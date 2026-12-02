#!/usr/bin/env python3
"""Build the same root-relative HTML source for isolated sandbox or approved production."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,re,shutil,sys
ROOT=Path(__file__).resolve().parents[2]
MODE=sys.argv[1] if len(sys.argv)==2 else ''
if MODE not in ('sandbox','production'):raise SystemExit('Choose sandbox or production.')
if MODE=='production':
 approval=json.loads((ROOT/'deployment/render/release-approval.json').read_text())
 if not (approval.get('approved') is True and approval.get('approved_by') and approval.get('approved_at') and re.fullmatch('[a-f0-9]{40}',approval.get('tested_sandbox_commit') or '')):
  raise SystemExit('Production blocked: record explicit approval of the tested sandbox release first.')
SOURCE=ROOT/'site';OUT=ROOT/'dist'
if OUT.exists():shutil.rmtree(OUT)
shutil.copytree(SOURCE,OUT)
# Host-specific config files are source material, not public downloads on Render.
for name in ['.htaccess','_redirects']:
 (OUT/name).unlink(missing_ok=True)
if MODE=='sandbox':
 for p in OUT.glob('sitemap*.xml'):p.unlink()
 for p in OUT.rglob('*.html'):
  s=p.read_text().replace('data-environment="production"','data-environment="preview"')
  s=re.sub(r'<meta\b(?=[^>]*\bname="(?:robots|googlebot|bingbot)")[^>]*>','',s,flags=re.I)
  s=s.replace('</head>','<meta name="robots" content="noindex,nofollow,noarchive,nosnippet,noimageindex"></head>')
  s=re.sub(r'<script\b[^>]*type="application/ld\+json"[^>]*>.*?</script>','',s,flags=re.S|re.I)
  # Never load the real production enquiry form in the sandbox, even after consent.
  s=re.sub(r'<iframe\b[^>]*(?:src|data-privacy-src)="https://app\.studioninja\.co/[^\"]*"[^>]*>.*?</iframe>','<p class="sandbox-form-notice" role="note">Enquiries are disabled in this preview. No message will be sent.</p>',s,flags=re.S|re.I)
  s=re.sub(r'<script\b[^>]*(?:src|data-privacy-src)="https://app\.studioninja\.co/[^\"]*"[^>]*>.*?</script>','',s,flags=re.S|re.I)
  # Remove consent wrappers that would otherwise keep offering to load a removed form.
  s=re.sub(r'<div class="privacy-placeholder"[^>]*>.*?</div>','',s,flags=re.S) if 'sandbox-form-notice' in s else s
  s=re.sub(r'<a\b[^>]*href="https://app\.studioninja\.co/[^\"]*"[^>]*>.*?</a>','<span>Form unavailable in the sandbox.</span>',s,flags=re.S|re.I)
  if 'sandbox-form-notice' in s:
   s=s.replace('Tell Elsa about your business, your goals and any ideas you have. Required fields are marked with an asterisk.','This is a test preview. Enquiry submission is disabled.')
  assert not re.search(r'<form\b',s,re.I),f'Unreviewed form in sandbox: {p}'
  assert not re.search(r'<(?:iframe|script|a)\b[^>]*(?:src|data-privacy-src|href)="https://app\.studioninja\.co/',s,re.I),p
  p.write_text(s)
 (OUT/'robots.txt').write_text('User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n')
class Tags(HTMLParser):
 def __init__(self):super().__init__();self.tags=[]
 def handle_starttag(self,t,a):self.tags.append((t,dict(a)))
errors=[];pages=list(OUT.rglob('*.html'))
for p in pages:
 s=p.read_text();parser=Tags();parser.feed(s)
 if '/Eyetell/' in s:errors.append(f'GitHub Pages path in {p}')
 if MODE=='sandbox' and 'noindex,nofollow' not in s:errors.append(f'Missing noindex: {p}')
 for tag,a in parser.tags:
  for key in ['href','src','poster','data-case-url']:
   v=a.get(key,'');u=urlsplit(v)
   if not v.startswith('/') or v.startswith('//'):continue
   target=OUT/unquote(u.path).lstrip('/')
   if target.is_dir():target=target/'index.html'
   if not target.exists():errors.append(f'Broken {key} {v} in {p}')
if errors:raise SystemExit('\n'.join(errors))
(OUT/'build-info.json').write_text(json.dumps({'environment':MODE,'form_submission':MODE=='production','pages':len(pages)},indent=2)+'\n')
print(f'Validated {MODE}: {len(pages)} pages, root-relative links, form isolation checked.')
