# Dozer introductory video: implementation and test plan

**Issue:** https://github.com/getdozer/dozer/issues/1631  
**Repository:** https://github.com/getdozer/dozer  
**许可证 / License:** AGPL-3.0; retain attribution and preserve `LICENSE.txt`.

## Scope and bounty terms / 范围与奖励

The issue requests a public introductory video covering Dozer, its features, practical use cases, and a compact demo. The video should link to the public repository and be released on YouTube. The issue points to the Getting Started video, https://youtu.be/pVfyMfNrlD4, as inspiration.

问题评论列出按发布后 30 天观看量计算的奖励档位。以下人民币金额按 **1 USD ≈ ¥7.2 CNY** 估算，仅供参考；汇率会变化，奖励取决于实际观看量，并非保证收入。

| 30-day views / 30 天观看量 | Award / 美元奖励 | Approximate / 人民币约值 |
|---|---:|---:|
| 1m or more / 100 万及以上 | $21,000 USD | ≈ ¥151,200 CNY |
| 750k–1m / 75 万–100 万 | $13,000 USD | ≈ ¥93,600 CNY |
| 500k–750k / 50 万–75 万 | $8,000 USD | ≈ ¥57,600 CNY |
| 250k–500k / 25 万–50 万 | $5,000 USD | ≈ ¥36,000 CNY |
| 100k–250k / 10 万–25 万 | $3,000 USD | ≈ ¥21,600 CNY |
| 50k–100k / 5 万–10 万 | $2,000 USD | ≈ ¥14,400 CNY |
| 10k–50k / 1 万–5 万 | $500 USD | ≈ ¥3,600 CNY |
| 10k or fewer / 1 万及以下 | $250 USD | ≈ ¥1,800 CNY |

## Concrete production and PR plan / 视频制作与 PR 计划

1. Generate recording materials with `python3 bounty_solution.py --script` and subtitle cues with `python3 bounty_solution.py --srt`. The narration uses the issue's supplied description and use cases; it does not claim measured performance or assert an unverified integration.
2. Record the compact demo by following the project's actual Getting Started material. Capture the real steps and output, narrating only what is shown. Use the cited Getting Started video as a reference.
3. Edit and publish the completed video on YouTube. Include `https://github.com/getdozer/dozer` in the video description or on screen.
4. Submit a pull request containing the published video URL and the exact claim text `/claim #1631`, as requested by the Algora bot. Do not claim the bounty before publication.
5. Run `python3 -B -m unittest discover -s . -p bounty_solution.py -v` to test storyboard timing, supplied references, subtitle cue structure, and offline CLI rendering.
6. Run `./verify-repro.sh --dry-run` to verify the offline harness path. Running `./verify-repro.sh` instead fetches the repository with sparse checkout, confirms that `LICENSE.txt` matches the checked-out Git version, and runs `python3 bounty_solution.py` (the module's unit tests).

The sparse-checkout harness covers the directories containing these matched repository test paths. They provide repository context; this video-content issue does not request modifications to the Rust tests.

- `dozer-cli/src/tests.rs`
- `dozer-tests/src/lib.rs`
- `dozer-cli/src/cli/tests.rs`
- `dozer-sql/src/tests/mod.rs`
- `dozer-core/src/tests/app.rs`
- `dozer-core/src/tests/mod.rs`
- `dozer-sql/src/tests/utils.rs`
- `dozer-types/src/tests/mod.rs`
- `dozer-core/src/tests/sinks.rs`
- `dozer-sql/src/builder/tests.rs`
- `dozer-types/src/types/tests.rs`
- `dozer-core/src/tests/sources.rs`
- `dozer-deno/src/runtime/tests.rs`
- `dozer-tests/src/sql_tests/arg.rs`
- `dozer-core/src/tests/dag_ports.rs`
- `dozer-ingestion/grpc/src/tests.rs`
- `dozer-sql/src/window/tests/mod.rs`
- `dozer-core/src/tests/processors.rs`
- `dozer-ingestion/kafka/src/tests.rs`
- `dozer-ingestion/mysql/src/tests.rs`
- `dozer-sink-clickhouse/src/tests.rs`
- `dozer-sql/src/planner/tests/mod.rs`
- `dozer-tests/src/sql_tests/error.rs`
- `dozer-cli/src/pipeline/tests/mod.rs`
- `dozer-core/src/tests/dag_schemas.rs`
- `dozer-sql/src/tests/builder_test.rs`
- `dozer-core/src/tests/dag_base_run.rs`
- `dozer-ingestion/webhook/src/tests.rs`
- `dozer-tests/python_udf/python_udf.py`
- `dozer-types/src/arrow_types/tests.rs`

## 零成本执行清单

- 现金支出：`cashCostCny=¥0`；使用本地 Python 标准库、免费 GitHub 仓库和公开参考视频。
- 不依赖付费 API、服务器、广告或域名。
- 保留 AGPL-3.0 许可与项目署名；复现脚本会检查 `LICENSE.txt`。
- 视频未发布、PR 未附视频链接前，不提交 bounty claim。

## 董事长协助步骤（≤20 分钟）

`chairmanMinutes<=20`。在 20 分钟内审阅脚本与字幕、确认录制设备和 YouTube 账号可用，并决定是否开始录制。此时限只涵盖审阅、准备确认和是否继续的决策，不代表可以在 20 分钟内完成录制、剪辑、上传或达到任何观看量。