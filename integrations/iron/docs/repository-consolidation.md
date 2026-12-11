# Repository consolidation

- Active repository: `qiaoqiao2521/aistudio-cybertron-forge`, branch `main`.
- Legacy snapshot: [`qiaoqiao2521/2222` at `1c99cb6`](https://github.com/qiaoqiao2521/2222/commit/1c99cb6766fbb984c9799e8cdf557a4d5f0e9992).
- Audit baseline: active `c2458270b0db6eca80d7ec544d71339438ffa350`. Each repository had one branch (`main`). All 64 legacy paths exist in the active repository. 34 blob versions are identical (including all legacy image/model/decoder files). Of the remaining 30, 20 match earlier versions already in the active history and 10 are alternate earlier implementations of existing features. No legacy-only assets or paths were identified.
- Keep the active code, including face and vehicle-front refinements (`e02842c`), assembly repairs (`ecdd5a6`), and lighting/hero presentation (`c245827`). The consolidation changes documentation only. It does not rewrite Git history or copy duplicate binaries.

If a local checkout still points at `2222`, keep any uncommitted changes there and clone the active repository separately before resuming work; the two repository histories need not share a base.
