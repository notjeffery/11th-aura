-- Customers can send a review from the website.
-- It arrives hidden (not approved) and can't claim "verified" or add a photo;
-- she approves it from the admin console before it appears on the site.
create policy "Anyone can submit a review" on public.testimonials
  for insert to anon, authenticated
  with check (
    is_approved = false
    and is_verified = false
    and photo_url is null
    and char_length(name) between 1 and 60
    and char_length(message) between 10 and 600
    and (rating is null or rating between 1 and 5)
  );

grant insert on public.testimonials to anon;