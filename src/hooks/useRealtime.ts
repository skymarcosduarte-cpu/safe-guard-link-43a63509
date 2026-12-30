// Reportes de carretera en tiempo real

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RoadReport {
  id: string;
  user_id: string;
  trip_id: string | null;
  category: string;
  severity: number;
  title: string;
  description: string | null;
  lat: number;
  lng: number;
  is_active: boolean;
  created_at: string;
  resolved_at: string | null;
  verification_count: number;
  verified_by: string[];
}

// Hook for road reports with improved real-time sync
export function useRoadReports() {
  const [reports, setReports] = useState<RoadReport[]>([]);

  const fetchReports = useCallback(async () => {
    const { data, error } = await supabase
      .from('road_reports')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      console.log('[useRoadReports] Fetched reports:', data.length);
      setReports(data as RoadReport[]);
    } else if (error) {
      console.error('[useRoadReports] Error fetching reports:', error);
    }
  }, []);

  useEffect(() => {
    fetchReports();

    console.log('[useRoadReports] Setting up realtime subscription...');
    const channel = supabase
      .channel('road_reports_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'road_reports' },
        (payload) => {
          console.log('[useRoadReports] INSERT:', payload.new);
          const newReport = payload.new as RoadReport;
          if (newReport.is_active) {
            setReports(prev => [newReport, ...prev].slice(0, 100));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'road_reports' },
        (payload) => {
          console.log('[useRoadReports] UPDATE:', payload.new);
          const updated = payload.new as RoadReport;
          setReports(prev => {
            if (!updated.is_active) {
              return prev.filter(r => r.id !== updated.id);
            }
            const exists = prev.find(r => r.id === updated.id);
            if (exists) {
              return prev.map(r => r.id === updated.id ? updated : r);
            }
            return [updated, ...prev].slice(0, 100);
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'road_reports' },
        (payload) => {
          console.log('[useRoadReports] DELETE:', payload.old);
          const deleted = payload.old as RoadReport;
          setReports(prev => prev.filter(r => r.id !== deleted.id));
        }
      )
      .subscribe((status) => {
        console.log('[useRoadReports] Subscription status:', status);
      });

    return () => {
      console.log('[useRoadReports] Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [fetchReports]);

  return { reports, refetch: fetchReports };
}
