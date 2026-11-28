-- Verify and apply only if needed. Do not use a secret/service_role key in the browser.
-- Public read of archive row
alter table public.script_archive enable row level security;
drop policy if exists "Public can read published archive" on public.script_archive;
create policy "Public can read published archive" on public.script_archive for select to anon, authenticated using (true);
-- Admin UID used in the setup conversation
drop policy if exists "Only owner can insert archive" on public.script_archive;
create policy "Only owner can insert archive" on public.script_archive for insert to authenticated with check (auth.uid() = 'd0b442ea-bd44-4029-ad0a-e024bf3aeec4'::uuid);
drop policy if exists "Only owner can update archive" on public.script_archive;
create policy "Only owner can update archive" on public.script_archive for update to authenticated using (auth.uid() = 'd0b442ea-bd44-4029-ad0a-e024bf3aeec4'::uuid) with check (auth.uid() = 'd0b442ea-bd44-4029-ad0a-e024bf3aeec4'::uuid);
drop policy if exists "Only owner can delete archive" on public.script_archive;
create policy "Only owner can delete archive" on public.script_archive for delete to authenticated using (auth.uid() = 'd0b442ea-bd44-4029-ad0a-e024bf3aeec4'::uuid);
