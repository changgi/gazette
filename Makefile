.PHONY: test e2e live audit check serve og dict i18n

test:
	NODE_OPTIONS="--require ./scripts/local-dns.cjs" npx vitest run --pool=forks

e2e:
	python3 scripts/e2e_check.py --shots snapshots

live:
	python3 scripts/live_check.py

audit:
	bash scripts/audit_local.sh 8182 reports/d17

check:
	python3 harness/check.py --with-e2e

serve:
	python3 scripts/static_server.py . 8080

og:
	python3 scripts/make_og.py

dict:
	python3 scripts/build_dict.py

i18n: dict
	python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
