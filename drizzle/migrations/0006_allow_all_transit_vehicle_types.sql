ALTER TABLE public.transit_trips
  DROP CONSTRAINT transit_trips_transit_type_check;

ALTER TABLE public.transit_trips
  ADD CONSTRAINT transit_trips_transit_type_check
  CHECK (transit_type = ANY (ARRAY['ROAD', 'FLIGHT', 'HELICOPTER', 'BICYCLE', 'MOTORCYCLE', 'BUS']));