# V0.9.1 closeout — isolated regression evidence

Date: 2026-12-09. Source commit under test: `9c7affb946053e690e34cfaa6fd6952f02846517`. Production/main baseline at time of testing: `7034e1bc5a47b67d14570e105db9c9e7bad70956`. This is development evidence, NOT a release or production deployment. Do not include this directory in the production website upload.

## Frozen scope

F18 name/remark separation; F19 twelve scenic avatars; F20 comment policy at publication; F22 batch media deletion; F23 compact editorial preview; F24 correspondence/status; F25 seasonal sound toggle; F26 first-visit/release introduction; F27 feedback deletion and abuse limits; F28 administrator messages; F29 comment tombstones/moderation. F21 is deferred; F11 is independent. No scope additions.

## Actual new results

- Test-only Supabase project Whistling-Snow-Test: 22 assertion groups passed in one transaction, rolled back. Synthetic friend/invitation/session created within that transaction; random tokens were not output. No production SQL, storage, or network calls.
- F19: 12 avatar SVG paths fetched at pinned Git commit; all have SVG opening/closing tags and no obvious script, foreignObject, embedded frame, event handler, or external href/src matching the static check. Catalog has 12 distinct IDs and loads before runtime in index.html. This is a narrow static check, not a complete SVG security audit.
- Chromium 144.0.7559.96, offline Playwright, F19: 24/24 assertions passed. Exact avatars.js transferred and verified with git hash-object against blob ad8243e5ce9ec0e80f62240be19e77a9b40f29af; Node --check passed. Verified frozen catalog, all 12 paths/classes/empty alt attributes, and ten invalid input fallbacks. No actual SVG decoding or full profile picker tested.
- Chromium, offline Playwright, F23: 54/54 assertions passed. The compact-preview CSS rule was copied from pinned assets/css/reading.css; synthetic DOM was used, not the full site. At widths 320/390/600/768/1280/1920: right photo positioning, height <=184px, contain, title clamp, responsive excerpt clamp, no horizontal overflow, expanded comments outside preview and not clipped, and hidden photos returning to one column. Full stylesheet interactions and actual media/gallery fetch remain untested.
- Prior chat round: reported 8 anonymous/invalid-token and 11 owner assertion groups passed against test DB. Not rerun here; first prior anonymous attempt failed because is_site_owner itself denied anon execution, then corrected assertion allowed either explicit false or insufficient privilege.

## Reproduce new database assertions

Only run against a separately verified isolated TEST project. Do not execute against production. Run the entire block as one transaction, with a management connection capable of SET LOCAL ROLE; no real data is selected. The transaction must roll back, including on failure.

```sql
begin;
do $fixture$ declare f uuid; i uuid; tok text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''); begin
 insert into ws_hidden.friends(display_name) values('WS-CLOSEOUT-SYNTHETIC-REMARK') returning id into f;
 insert into ws_hidden.invitations(label,key_hash,friend_id) values('WS-CLOSEOUT-SYNTHETIC',sha256(convert_to(gen_random_uuid()::text,'UTF8')),f) returning id into i;
 insert into ws_hidden.sessions(token_hash,invitation_id,expires_at) values(sha256(convert_to(tok,'UTF8')),i,clock_timestamp()+interval '1 hour');
 perform set_config('ws.closeout.token',tok,true);
 perform set_config('ws.closeout.friend',f::text,true);
end $fixture$;
set local role anon;
do $test$ declare tok text:=current_setting('ws.closeout.token'); r jsonb; a text; ver text; begin
 r:=public.ws_corner_profile(tok);
 if r->>'nickname' is distinct from '朋友' or r->>'remark' is distinct from 'WS-CLOSEOUT-SYNTHETIC-REMARK' then raise exception 'FAIL initial name separation'; end if;
 if r->>'nickname_prompt_needed' is distinct from 'true' or r->'intro'->>'kind' is distinct from 'welcome' then raise exception 'FAIL first welcome'; end if;
 ver:=r->'intro'->>'version';
 foreach a in array array['snow','moon','pine','wave','star','sun','lake','mist','cabin','city','town','plane'] loop
  r:=public.ws_corner_profile_save(tok,'Synthetic nickname',a,'Synthetic private signature');
  if r->>'avatar' is distinct from a or r->>'nickname' is distinct from 'Synthetic nickname' or r->>'remark' is distinct from 'WS-CLOSEOUT-SYNTHETIC-REMARK' then raise exception 'FAIL avatar/name %',a; end if;
 end loop;
 begin perform public.ws_corner_profile_save(tok,'Synthetic nickname','https://example.invalid/a.svg',''); raise exception 'FAIL invalid avatar'; exception when invalid_parameter_value then null; end;
 begin perform public.ws_corner_profile_save(tok,'   ','snow',''); raise exception 'FAIL blank nickname'; exception when invalid_parameter_value then null; end;
 perform public.ws_corner_intro_ack(tok,'welcome',ver,false);
 r:=public.ws_corner_profile(tok);
 if r->'intro' is distinct from 'null'::jsonb or r->>'nickname_prompt_needed' is distinct from 'false' then raise exception 'FAIL welcome acknowledgment'; end if;
 begin perform public.ws_corner_intro_ack(tok,'update','SYNTHETIC-WRONG-VERSION',false); raise exception 'FAIL stale release'; exception when serialization_failure then null; end;
 begin perform public.ws_owner_message_feed('all',20,0); raise exception 'FAIL friend owner feed access'; exception when insufficient_privilege then null; end;
 begin perform public.ws_owner_message_read('like',array[gen_random_uuid()],false); raise exception 'FAIL friend owner mark-read'; exception when insufficient_privilege then null; end;
end $test$;
reset role;
do $test$ declare r text;begin
 r:=ws_hidden.friend_visible_name('Synthetic nickname','Private remark',false); if r is distinct from 'Synthetic nickname' then raise exception 'FAIL public remark leakage';end if;
 r:=ws_hidden.friend_visible_name('Synthetic nickname','Private remark',true); if r is distinct from 'Synthetic nickname（Private remark）' then raise exception 'FAIL owner remark';end if;
end $test$;
rollback;
select 'PASS: 22 assertion groups; 12 avatar choices included; synthetic data rolled back' as result;
```

## Remaining gates

Complete repository checkout failed in this isolated container because github.com DNS resolution was unavailable. The connector could read individual files but did not provide a full local checkout. The default config deliberately disables service connections outside the production origin; use a separate, explicit test configuration, never bypass it by using the production host. Full browser regression, real test Storage integration, actual sign-in/letter/feedback/message flows, F26 release defer flow, F25 sound activation, complete stylesheet/visual review, Safari/physical mobile validation, migration inventory and production compatibility gates remain open. Earlier commit descriptions provide historical evidence only. No claim of RC/STABLE or eleven requirements fully accepted. No changes to website runtime or deployed files in this evidence commit. No production changes, merge, or deployment.
