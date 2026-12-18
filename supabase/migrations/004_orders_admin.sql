-- Admins can see orders and update their status
create policy "Admins read orders" on public.orders
  for select to authenticated using (public.is_admin());

create policy "Admins update orders" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins read order items" on public.order_items
  for select to authenticated using (public.is_admin());

grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;