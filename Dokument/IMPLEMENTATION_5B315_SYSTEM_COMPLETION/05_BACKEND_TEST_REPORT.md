# 05 — Backend Test Report

- Dependensi test dipasang via `uv pip install --python .venv/bin/python pytest httpx`: pytest 9.2.0, httpx 0.29.0 (+6 deps). Tidak mengubah requirements produksi.
- Perintah: `.venv/bin/python -m pytest -q --disable-warnings`.
- Hasil: **606 passed, 2 warnings in 80.27s** (exit 0). Log: `logs/pytest.log`.
- Compileall backend/scripts: exit 0 (dari Stage 5B.3.14; log tersedia di folder sebelumnya).
- Test mencakup unit/integration/API/auth/database/importer/recommender/SAW/ANDIL/GGL/biaya/history/meal plan sesuai suite repository.