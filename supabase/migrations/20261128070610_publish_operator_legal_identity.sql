-- Publica la identidad legal del responsable de Rolé.
--
-- Datos del registro: FUDI S.A.S., RUC 2390654221001, constituida el
-- 23 de noviembre de 2026, Santo Domingo de los Colorados, Ecuador.
-- Actividad CIIU J6311.03; ficha pública: FUDI S.A.S. en Datacil.
--
-- Rollback: restaurar los valores placeholder de 20261001054104 en
-- legal.company_name / legal.controller_identity / legal.ruc / legal.address
-- y las fechas 2026-04-19 en legal.privacy_updated_at / legal.terms_updated_at.
begin;

update public.app_config
   set value = to_jsonb('FUDI S.A.S.'::text),
       description = 'Razón social del responsable del tratamiento',
       updated_at = now()
 where key = 'legal.company_name'
   and value #>> '{}' <> 'FUDI S.A.S.';

update public.app_config
   set value = to_jsonb('2390654221001'::text),
       description = 'RUC del responsable, publicado en términos y privacidad',
       updated_at = now()
 where key = 'legal.ruc'
   and value #>> '{}' <> '2390654221001';

update public.app_config
   set value = to_jsonb('Santo Domingo de los Colorados, Ecuador'::text),
       description = 'Domicilio del responsable del tratamiento',
       updated_at = now()
 where key = 'legal.address'
   and value #>> '{}' <> 'Santo Domingo de los Colorados, Ecuador';

update public.app_config
   set value = to_jsonb('FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados, Ecuador'::text),
       description = 'Identidad del responsable: sustituye {controllerIdentity} en términos y privacidad',
       updated_at = now()
 where key = 'legal.controller_identity'
   and value #>> '{}' <> 'FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados, Ecuador';

update public.app_config
   set value = to_jsonb('2026-11-28'::text),
       updated_at = now()
 where key in ('legal.privacy_updated_at', 'legal.terms_updated_at')
   and value #>> '{}' <> '2026-11-28';

do $verify$
begin
  if (select count(*)
        from (values
          ('legal.company_name', 'FUDI S.A.S.'),
          ('legal.ruc', '2390654221001'),
          ('legal.address', 'Santo Domingo de los Colorados, Ecuador'),
          ('legal.controller_identity', 'FUDI S.A.S., RUC 2390654221001, Santo Domingo de los Colorados, Ecuador'),
          ('legal.privacy_updated_at', '2026-11-28'),
          ('legal.terms_updated_at', '2026-11-28')
        ) as expected(k, v)
        join public.app_config c
          on c.key = expected.k
         and c.value #>> '{}' = expected.v
         and c.active) <> 6 then
    raise exception 'operator legal identity was not published';
  end if;
end $verify$;

commit;