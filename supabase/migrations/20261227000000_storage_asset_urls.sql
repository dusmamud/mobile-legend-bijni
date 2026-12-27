-- Update seeded image URLs to point to public Supabase Storage bucket "mobiles/assets/*"
do $$
declare
  base_url text := 'https://qhzekanwizpgwsjbhrrz.supabase.co/storage/v1/object/public/mobiles/assets';
begin
  update public.categories
  set image = base_url || substring(image from 8)
  where image like '/images/%';

  update public.spotlight_slides
  set image = base_url || substring(image from 8)
  where image like '/images/%';

  update public.products
  set image = case
    when image like '/images/%.svg' then base_url || regexp_replace(substring(image from 8), '\.svg$', '.webp')
    when image like '/images/%' then base_url || substring(image from 8)
    else image
  end
  where image like '/images/%';

  update public.products p
  set gallery = (
    select coalesce(jsonb_agg(
      case
        when elem like '/images/%.svg' then to_jsonb(base_url || regexp_replace(substring(elem from 8), '\.svg$', '.webp'))
        when elem like '/images/%' then to_jsonb(base_url || substring(elem from 8))
        else to_jsonb(elem)
      end
    ), '[]'::jsonb)
    from jsonb_array_elements_text(p.gallery) as elem
  )
  where p.gallery::text like '%/images/%';

  update public.products p
  set variants = (
    select coalesce(jsonb_agg(
      case
        when (elem ? 'image') and (elem->>'image') like '/images/%.svg'
          then jsonb_set(elem, '{image}', to_jsonb(base_url || regexp_replace(substring(elem->>'image' from 8), '\.svg$', '.webp')))
        when (elem ? 'image') and (elem->>'image') like '/images/%'
          then jsonb_set(elem, '{image}', to_jsonb(base_url || substring(elem->>'image' from 8)))
        else elem
      end
    ), '[]'::jsonb)
    from jsonb_array_elements(p.variants) as elem
  )
  where p.variants::text like '%/images/%';
end $$;
