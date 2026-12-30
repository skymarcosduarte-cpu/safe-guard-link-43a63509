CREATE OR REPLACE FUNCTION public.has_active_trip(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.transit_trips t WHERE t.user_id = _user_id AND t.status = 'ACTIVE');
$$;
REVOKE EXECUTE ON FUNCTION public.has_active_trip(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_trip(uuid) TO authenticated, service_role;
ALTER POLICY "Authenticated users can view online locations" ON public.user_locations TO authenticated
  USING (is_online = true AND public.has_active_trip(user_id));
UPDATE public.user_locations ul SET is_online = false WHERE is_online AND NOT public.has_active_trip(ul.user_id);