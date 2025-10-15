import type {
  QueryData,
  REALTIME_POSTGRES_CHANGES_LISTEN_EVENT,
  RealtimePostgresChangesFilter,
  RealtimePostgresChangesPayload,
} from '@supabase/supabase-js';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { Chart, type AxisOptions, type Position } from 'react-charts';
import Form from '../components/Form';
import type { Database, Tables } from '../database.types';
import supabase from '../supabaseClient';

const metricsQuery = supabase.from('sales_deals').select(
  `
        value.sum(),
        ...user_profiles!inner(
          name
        )
        `
);
type MetricsRes = QueryData<typeof metricsQuery>;

const fetchMetrics = async () => {
  const { data, error } = await metricsQuery;

  if (error) throw error;
  return data ?? [];
};

export type Metric = Pick<Tables<'sales_deals'>, 'user_id'> & { sum: number };
type FormattedRes = { primary: string | null; secondary: number };

function metricsToChartData(metrics: MetricsRes) {
  return metrics.map((m) => ({
    primary: m.name,
    secondary: m.sum,
  }));
}

const primaryAxis: AxisOptions<FormattedRes> = {
  getValue: (d) => d.primary,
  scaleType: 'band',
  // padding: 0.2,
  position: 'bottom' as Position,
};

const secondaryAxes: AxisOptions<FormattedRes>[] = [
  {
    getValue: (d) => d.secondary,
    elementType: 'bar',
    scaleType: 'linear',
    min: 0,
    // max: y_max(),
    // padding: {
    //   top: 20, bottom: 40
    // }
  },
];

// function y_max(metrics: Res[]) {
//   if (metrics.length > 0) {
//     return Math.max(...metrics.map((m) => m.sum));
//   }
//   return 5000;
// }

// Parameters<typeof originalFunction>
// function useSubscription<T extends { [key: string]: any }>(
//   name: string,
//   filter: RealtimePostgresChangesFilter<`${"*" | "INSERT" | "UPDATE" | "DELETE"}`>, // <`${REALTIME_POSTGRES_CHANGES_LISTEN_EVENT.ALL}`>,
//   cb: (d: RealtimePostgresChangesPayload<T>) => void
// ) {
// type OnParams = any; // Parameters<typeof supabase.ch>
export type TableName = keyof Database['public']['Tables'];
type FilterOptions<K extends `${REALTIME_POSTGRES_CHANGES_LISTEN_EVENT}`> =
  RealtimePostgresChangesFilter<K> & { table: TableName };

function useSubscription<
  T extends { [key: string]: any },
  K extends `${REALTIME_POSTGRES_CHANGES_LISTEN_EVENT}`
>(
  name: string,
  filter: FilterOptions<K>,
  cb: (d: RealtimePostgresChangesPayload<T>) => void
) {
  useEffect(() => {
    const channel = supabase
      .channel(name)
      .on<T>(
        'postgres_changes' as any,
        filter,
        (payload: RealtimePostgresChangesPayload<T>) => {
          console.log('changes: ', payload);
          cb(payload as RealtimePostgresChangesPayload<T>);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [name, cb]);
}

const Dashboard = () => {
  const query = useQuery({ queryKey: ['sales'], queryFn: fetchMetrics });
  const chartData = useMemo(
    () => [
      {
        label: 'Sales',
        data: query.data ? metricsToChartData(query.data) : [],
      },
    ],
    [query.data]
  );
  console.log(query.data);

  useSubscription<Tables<'sales_deals'>, '*'>(
    'deal-changes',
    {
      event: '*',
      schema: 'public',
      table: 'sales_deals',
    },
    () => {
      console.log('refetching deal changes...');
      query.refetch();
    }
  );
  // useSubscription<{[key: string]: any}, '*'>('deal-changes', 'sales_deals', () => {
  //   console.log('refetching deal changes...');
  //   query.refetch();
  // });

  if (query.isLoading) return <div>Loading...</div>;

  if (query.isError)
    return (
      <div>
        <pre>{JSON.stringify(query.error, null, 2)}</pre>
      </div>
    );

  return (
    <div className='dashboard-wrapper'>
      <div className='chart-container'>
        <h2>Total Sales This Quarter ($)</h2>
        <div style={{ flex: 1 }}>
          <Chart<FormattedRes>
            options={{
              data: chartData,
              primaryAxis,
              secondaryAxes,
              // type: 'bar',
              defaultColors: ['#58d675'],
              tooltip: {
                show: false,
              },
            }}
          />
          {/* <pre>{JSON.stringify(query.data, null, 2)}</pre> */}
        </div>
      </div>

      <Form />
    </div>
  );
};

export default Dashboard;
