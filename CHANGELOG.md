# Changelog

## [0.13.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.12.3...agentic-review-v0.13.0) (2026-12-09)


### Features

* Discover nested repositories and submodules ([#144](https://github.com/stefanpantic/local-review-vscode-extension/issues/144)) ([be83464](https://github.com/stefanpantic/local-review-vscode-extension/commit/be834641e07e8c22ec3c4e3a73f85bdbebb2342b))

## [0.12.3](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.12.2...agentic-review-v0.12.3) (2026-10-17)


### Bug Fixes

* author agent comments as the human and mark them by origin ([#129](https://github.com/stefanpantic/local-review-vscode-extension/issues/129)) ([d13db3e](https://github.com/stefanpantic/local-review-vscode-extension/commit/d13db3ead2731e369b413c4b8b1ffb727df052dd))
* post file-level comments through a pending review ([#131](https://github.com/stefanpantic/local-review-vscode-extension/issues/131)) ([8fec2a1](https://github.com/stefanpantic/local-review-vscode-extension/commit/8fec2a176cdbefaa319b31eb48cf1770bda99b82))
* show a submitted AI Agent comment under the GitHub login that posted it ([#127](https://github.com/stefanpantic/local-review-vscode-extension/issues/127)) ([3a5e555](https://github.com/stefanpantic/local-review-vscode-extension/commit/3a5e5558ec1c95d7f521fa5b752e1da7f1e24f70))
* show the via MCP badge after the author, and keep origins on discard ([#130](https://github.com/stefanpantic/local-review-vscode-extension/issues/130)) ([8438660](https://github.com/stefanpantic/local-review-vscode-extension/commit/84386604011eb4aec768becdbd43e57a1aa1f30e))

## [0.12.2](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.12.1...agentic-review-v0.12.2) (2026-10-09)


### Bug Fixes

* link submitted comments by position, and stop sync and poll from overwriting a Submit ([#123](https://github.com/stefanpantic/local-review-vscode-extension/issues/123)) ([a568537](https://github.com/stefanpantic/local-review-vscode-extension/commit/a56853710f43fdb3a39334fae6b48baff8d92a4a))

## [0.12.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.12.0...agentic-review-v0.12.1) (2026-10-08)


### Bug Fixes

* link submitted comments by id, and stop reporting a posted review as failed ([#121](https://github.com/stefanpantic/local-review-vscode-extension/issues/121)) ([63624c9](https://github.com/stefanpantic/local-review-vscode-extension/commit/63624c910e559e0abf354f89a327b44f1df378bc))

## [0.12.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.11.2...agentic-review-v0.12.0) (2026-10-01)


### Features

* name the GitHub rate limit that was hit, and show what is left in the status bar ([#118](https://github.com/stefanpantic/local-review-vscode-extension/issues/118)) ([66578d5](https://github.com/stefanpantic/local-review-vscode-extension/commit/66578d52aafe2c4acdb725d52049542286115db6))

## [0.11.2](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.11.1...agentic-review-v0.11.2) (2026-10-01)


### Bug Fixes

* report every Submit batch by name, and keep one GitHub request from stalling the rest ([#116](https://github.com/stefanpantic/local-review-vscode-extension/issues/116)) ([3df10a7](https://github.com/stefanpantic/local-review-vscode-extension/commit/3df10a774f046eba9c2bff64822f6811baa76d49))

## [0.11.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.11.0...agentic-review-v0.11.1) (2026-10-01)


### Bug Fixes

* cut the pull request poll's GraphQL cost and pause it when unused ([#114](https://github.com/stefanpantic/local-review-vscode-extension/issues/114)) ([36ffed7](https://github.com/stefanpantic/local-review-vscode-extension/commit/36ffed78e918f034376dd4e37e28f915f2830919))
* show a large Submit's progress by batch, and say when GitHub makes it wait ([#112](https://github.com/stefanpantic/local-review-vscode-extension/issues/112)) ([7072c21](https://github.com/stefanpantic/local-review-vscode-extension/commit/7072c21eeb2571d8244060f1029e25d2669e3093))

## [0.11.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.10.2...agentic-review-v0.11.0) (2026-09-30)


### Features

* warn when a repository is open in another window, and name it in every panel tab ([#111](https://github.com/stefanpantic/local-review-vscode-extension/issues/111)) ([e336211](https://github.com/stefanpantic/local-review-vscode-extension/commit/e336211298eecc2a07190a70b07b4b8995118039))


### Bug Fixes

* stop showing finished operations as notifications still in progress ([#109](https://github.com/stefanpantic/local-review-vscode-extension/issues/109)) ([b3d7841](https://github.com/stefanpantic/local-review-vscode-extension/commit/b3d784164e4173aa26dd9ad6e877ef88cdf2faac))

## [0.10.2](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.10.1...agentic-review-v0.10.2) (2026-09-28)


### Bug Fixes

* keep comment authorship right after a large Submit, and close notifications on their own ([#107](https://github.com/stefanpantic/local-review-vscode-extension/issues/107)) ([afd1f6f](https://github.com/stefanpantic/local-review-vscode-extension/commit/afd1f6feb03eb40709f747eba1d691e342cf501f))
* show a renamed file's current path over MCP, and list reactions in the pending tooltip ([#105](https://github.com/stefanpantic/local-review-vscode-extension/issues/105)) ([b4b0e8a](https://github.com/stefanpantic/local-review-vscode-extension/commit/b4b0e8a42a2c92100f974b4ee83be71f412457a0))

## [0.10.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.10.0...agentic-review-v0.10.1) (2026-09-25)


### Bug Fixes

* register the MCP server where Claude Code starts, and flag refused clients ([#103](https://github.com/stefanpantic/local-review-vscode-extension/issues/103)) ([a4473a1](https://github.com/stefanpantic/local-review-vscode-extension/commit/a4473a17c236729f2bcf60d811fa3223599251c8))

## [0.10.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.9.0...agentic-review-v0.10.0) (2026-09-25)


### Features

* review multi-root workspaces with a section and session per repository ([#101](https://github.com/stefanpantic/local-review-vscode-extension/issues/101)) ([31746bc](https://github.com/stefanpantic/local-review-vscode-extension/commit/31746bce8e1fb78f24ef0ae6134a6a942dc70aae))

## [0.9.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.8.1...agentic-review-v0.9.0) (2026-09-24)


### Features

* export a review as JSON ([#97](https://github.com/stefanpantic/local-review-vscode-extension/issues/97)) ([1792a00](https://github.com/stefanpantic/local-review-vscode-extension/commit/1792a00498c7899fe8a197f6edd507cc2a09bdc1))


### Bug Fixes

* add GitHub API rate-limit handling ([#89](https://github.com/stefanpantic/local-review-vscode-extension/issues/89)) ([bba3c1f](https://github.com/stefanpantic/local-review-vscode-extension/commit/bba3c1fa321d30b766a5ffbf2d7e67b72885f28c))
* back off the pull request poll after failed GitHub calls ([#98](https://github.com/stefanpantic/local-review-vscode-extension/issues/98)) ([2aed9db](https://github.com/stefanpantic/local-review-vscode-extension/commit/2aed9dbed357e891aa742e324e62f1817e450e1b))
* post a reaction staged on a comment that is not on GitHub yet ([#99](https://github.com/stefanpantic/local-review-vscode-extension/issues/99)) ([f106833](https://github.com/stefanpantic/local-review-vscode-extension/commit/f1068332fa382382a46ad5ce4a2861029550209c))

## [0.8.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.8.0...agentic-review-v0.8.1) (2026-09-04)


### Bug Fixes

* use smiley outline icon for add-reaction button ([#80](https://github.com/stefanpantic/local-review-vscode-extension/issues/80)) ([fbc5701](https://github.com/stefanpantic/local-review-vscode-extension/commit/fbc57013451ec8d3e351688e1b90fb0defec9b00))

## [0.8.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.7.0...agentic-review-v0.8.0) (2026-09-04)


### Features

* add file-level comments ([#76](https://github.com/stefanpantic/local-review-vscode-extension/issues/76)) ([f0a9e86](https://github.com/stefanpantic/local-review-vscode-extension/commit/f0a9e863336391f32860c65fc70a3f66fcf922e8))


### Bug Fixes

* paginate reactions to stay under GitHub's node limit ([#77](https://github.com/stefanpantic/local-review-vscode-extension/issues/77)) ([3b7bf59](https://github.com/stefanpantic/local-review-vscode-extension/commit/3b7bf59f48f09d01822565febb7b69f177524eb2))

## [0.7.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.6.0...agentic-review-v0.7.0) (2026-09-04)


### Features

* add emoji reactions to comments ([#75](https://github.com/stefanpantic/local-review-vscode-extension/issues/75)) ([bc276b5](https://github.com/stefanpantic/local-review-vscode-extension/commit/bc276b5bbc3d38f2f6b76bff4133bea2ce6474a4))


### Bug Fixes

* let an agent revise its own comments after they are submitted ([#69](https://github.com/stefanpantic/local-review-vscode-extension/issues/69)) ([e6f5f48](https://github.com/stefanpantic/local-review-vscode-extension/commit/e6f5f4820d81404f527743f0a555cc1b2677bce7))

## [0.6.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.5.0...agentic-review-v0.6.0) (2026-08-11)


### Features

* include the pull request description and commits in get_diff ([#67](https://github.com/stefanpantic/local-review-vscode-extension/issues/67)) ([2b8c753](https://github.com/stefanpantic/local-review-vscode-extension/commit/2b8c7534ed0b992de2df14cef010b7e13bb40366))

## [0.5.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.4.2...agentic-review-v0.5.0) (2026-08-09)


### Features

* filter, sort, and group review comments ([#61](https://github.com/stefanpantic/local-review-vscode-extension/issues/61)) ([01edf22](https://github.com/stefanpantic/local-review-vscode-extension/commit/01edf22456ce501a73700bc7d82a1e008ec89fe3))


### Bug Fixes

* refresh pull request metadata on sync and fix second reviews ([#66](https://github.com/stefanpantic/local-review-vscode-extension/issues/66)) ([bdc9c6a](https://github.com/stefanpantic/local-review-vscode-extension/commit/bdc9c6a04c224ae56417df80fa23fc711671c9bc))

## [0.4.2](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.4.1...agentic-review-v0.4.2) (2026-07-31)


### Bug Fixes

* stop a build from reloading the review ([#56](https://github.com/stefanpantic/local-review-vscode-extension/issues/56)) ([70bd2ed](https://github.com/stefanpantic/local-review-vscode-extension/commit/70bd2ed71a7234d274edcd09ff4662635b962e88))

## [0.4.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.4.0...agentic-review-v0.4.1) (2026-07-30)


### Bug Fixes

* wrap suggestion code in comments so the diff tint covers long lines ([#53](https://github.com/stefanpantic/local-review-vscode-extension/issues/53)) ([b32a5b7](https://github.com/stefanpantic/local-review-vscode-extension/commit/b32a5b748c45ead263fca96dfc25273e483c8ccc))

## [0.4.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.3.1...agentic-review-v0.4.0) (2026-07-29)


### Features

* let an agent edit and delete its own review comments over MCP ([#50](https://github.com/stefanpantic/local-review-vscode-extension/issues/50)) ([813fd00](https://github.com/stefanpantic/local-review-vscode-extension/commit/813fd00c7b8210550c7fc93fb40c74a0a551b4ea))


### Bug Fixes

* flag comments that sit in an unsubmitted GitHub review ([#49](https://github.com/stefanpantic/local-review-vscode-extension/issues/49)) ([165027a](https://github.com/stefanpantic/local-review-vscode-extension/commit/165027a79ee7f73d724120485ac3767cbaf086e9))

## [0.3.1](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.3.0...agentic-review-v0.3.1) (2026-07-28)


### Bug Fixes

* match team review requests in the pull request filter ([#47](https://github.com/stefanpantic/local-review-vscode-extension/issues/47)) ([367bc7c](https://github.com/stefanpantic/local-review-vscode-extension/commit/367bc7cd3f1c3967ff2ebf859b660ed94d30929a))

## [0.3.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.2.0...agentic-review-v0.3.0) (2026-07-28)


### Features

* filter the pull request list ([#45](https://github.com/stefanpantic/local-review-vscode-extension/issues/45)) ([55e6a2a](https://github.com/stefanpantic/local-review-vscode-extension/commit/55e6a2a6fffb2d98571b9195a1f55ca1ce28b515))

## [0.2.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.1.0...agentic-review-v0.2.0) (2026-07-27)


### Features

* find in the diff with Ctrl+F ([#43](https://github.com/stefanpantic/local-review-vscode-extension/issues/43)) ([676a512](https://github.com/stefanpantic/local-review-vscode-extension/commit/676a512a93ca9e350aeef2363a388811f69a8e80))


### Bug Fixes

* highlight Kotlin and other unregistered languages in the diff ([#42](https://github.com/stefanpantic/local-review-vscode-extension/issues/42)) ([7cf1248](https://github.com/stefanpantic/local-review-vscode-extension/commit/7cf1248e3bc7c37ef4aede1c50eb0fea55aeaad4))

## [0.1.0](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.8...agentic-review-v0.1.0) (2026-07-27)


### Features

* harden GitHub pull request write-back and sync ([#39](https://github.com/stefanpantic/local-review-vscode-extension/issues/39)) ([cbe7eec](https://github.com/stefanpantic/local-review-vscode-extension/commit/cbe7eec4ae308b3dc5aa5d6c509cb7c1fb4b9f6e))
* rename the extension to ReviewMate ([#40](https://github.com/stefanpantic/local-review-vscode-extension/issues/40)) ([11dfd82](https://github.com/stefanpantic/local-review-vscode-extension/commit/11dfd823a5fdda81e8e08865b7fb992111d322f4))
* review GitHub pull requests locally ([#34](https://github.com/stefanpantic/local-review-vscode-extension/issues/34)) ([e4e5b30](https://github.com/stefanpantic/local-review-vscode-extension/commit/e4e5b3001252ae277b553ed1804111b80333cf0d))
* write your pull request review back to GitHub ([#36](https://github.com/stefanpantic/local-review-vscode-extension/issues/36)) ([284dbb5](https://github.com/stefanpantic/local-review-vscode-extension/commit/284dbb543b5753fac3e332ba2daf14966d0df570))

## [0.0.8](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.7...agentic-review-v0.0.8) (2026-07-10)


### Features

* badge only unviewed files so the count tracks review progress ([#28](https://github.com/stefanpantic/local-review-vscode-extension/issues/28)) ([6fda14d](https://github.com/stefanpantic/local-review-vscode-extension/commit/6fda14d350baf6b6545dd4ae6e98734d5680eb99))

## [0.0.7](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.6...agentic-review-v0.0.7) (2026-07-08)


### Features

* badge the activity-bar icon with the changed-file count ([#26](https://github.com/stefanpantic/local-review-vscode-extension/issues/26)) ([f0c2b27](https://github.com/stefanpantic/local-review-vscode-extension/commit/f0c2b27a30e70a95b848f93b96d6dde05ee72e2b))

## [0.0.6](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.5...agentic-review-v0.0.6) (2026-07-06)


### Bug Fixes

* sort sidebar comments by line and focus outdated comments on click ([#24](https://github.com/stefanpantic/local-review-vscode-extension/issues/24)) ([9f18099](https://github.com/stefanpantic/local-review-vscode-extension/commit/9f1809968c7cd4da1393638da4067df24d0d249f))

## [0.0.5](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.4...agentic-review-v0.0.5) (2026-07-06)


### Features

* wrap-lines toggle and whole-diff horizontal scrolling ([#21](https://github.com/stefanpantic/local-review-vscode-extension/issues/21)) ([a2dd31b](https://github.com/stefanpantic/local-review-vscode-extension/commit/a2dd31b5e4aa9b31e4edc0d60964fac4cdfd637a))


### Bug Fixes

* update hero image ([#23](https://github.com/stefanpantic/local-review-vscode-extension/issues/23)) ([220ff09](https://github.com/stefanpantic/local-review-vscode-extension/commit/220ff093bc8cbd6d63321ffba13eb6e51fd9e6f6))

## [0.0.4](https://github.com/stefanpantic/local-review-vscode-extension/compare/agentic-review-v0.0.3...agentic-review-v0.0.4) (2026-07-05)


### Features

* add iteration 1 foundation (unified local diff) ([f69c08e](https://github.com/stefanpantic/local-review-vscode-extension/commit/f69c08ec5b5ffe56dce5211d8205a550373cfabb))
* add iteration 2 (diff sources, navigation, viewed-collapse) ([969835c](https://github.com/stefanpantic/local-review-vscode-extension/commit/969835cacff3acd1c7720bbe7908243d3e869c32))
* add iteration 3 (split view, whitespace toggle, syntax highlighting) ([1ecba96](https://github.com/stefanpantic/local-review-vscode-extension/commit/1ecba96e354d61376f675520dd54c33fd67b5bfa))
* add iteration 4 (inline commenting, line drift, comments sidebar) ([975fc0c](https://github.com/stefanpantic/local-review-vscode-extension/commit/975fc0c5e2d57d0d15227256f2974bf90d7c8d3a))
* add iteration 4b (block comments & suggestions) ([5da7d08](https://github.com/stefanpantic/local-review-vscode-extension/commit/5da7d08b622f49e59e6ed460791c840428a9daf1))
* add iteration 5 (branch-tied review sessions) ([c59e91a](https://github.com/stefanpantic/local-review-vscode-extension/commit/c59e91a7e677a5217552a042965eecc829a533ee))
* add iteration 6 (structured Markdown export) ([e9cc9a7](https://github.com/stefanpantic/local-review-vscode-extension/commit/e9cc9a7fc5d5df54162fdbe3adaf1be195cc2ebd))
* add iteration 7 (intra-line diff, expand/collapse context, auto-refresh, keyboard nav) ([5ab12f1](https://github.com/stefanpantic/local-review-vscode-extension/commit/5ab12f1bbaea31f4608931b5e6ad941643429ee9))
* add tooling, CI/CD and project docs ([d5957cd](https://github.com/stefanpantic/local-review-vscode-extension/commit/d5957cd824a2ab9933aeb167787ebaefaf6ea161))
* agentic integration via in-process MCP server ([#4](https://github.com/stefanpantic/local-review-vscode-extension/issues/4)) ([677ec92](https://github.com/stefanpantic/local-review-vscode-extension/commit/677ec927cd378f3a83d5dcf25a7298bf86153630))
* make MCP setup client-agnostic ([#6](https://github.com/stefanpantic/local-review-vscode-extension/issues/6)) ([d2abb12](https://github.com/stefanpantic/local-review-vscode-extension/commit/d2abb12b29f1b5f3f3d81bdd68ed2c6f2d42a970))
* publish to the VS Code Marketplace ([#17](https://github.com/stefanpantic/local-review-vscode-extension/issues/17)) ([57a3a41](https://github.com/stefanpantic/local-review-vscode-extension/commit/57a3a41d786a8ea621e0f6cac2ada92e0123f1df))


### Bug Fixes

* remove em-dashes from user-facing text ([#7](https://github.com/stefanpantic/local-review-vscode-extension/issues/7)) ([9529f34](https://github.com/stefanpantic/local-review-vscode-extension/commit/9529f34c0c1fd8ea11a9c30d4163461a9caa9590))
* rename the extension to Agentic Review ([#18](https://github.com/stefanpantic/local-review-vscode-extension/issues/18)) ([0b64120](https://github.com/stefanpantic/local-review-vscode-extension/commit/0b6412030a15f8443a211649fb97610f4a77c514))
* source-aware empty states, aligned source picker, tree-matched order ([c1185d5](https://github.com/stefanpantic/local-review-vscode-extension/commit/c1185d583b38fa4867e7cbe94a38ced00f41f6e7))

## [0.0.3](https://github.com/stefanpantic/local-review-vscode-extension/compare/local-review-v0.0.2...local-review-v0.0.3) (2026-07-05)


### Features

* agentic integration via in-process MCP server ([#4](https://github.com/stefanpantic/local-review-vscode-extension/issues/4)) ([677ec92](https://github.com/stefanpantic/local-review-vscode-extension/commit/677ec927cd378f3a83d5dcf25a7298bf86153630))
* make MCP setup client-agnostic ([#6](https://github.com/stefanpantic/local-review-vscode-extension/issues/6)) ([d2abb12](https://github.com/stefanpantic/local-review-vscode-extension/commit/d2abb12b29f1b5f3f3d81bdd68ed2c6f2d42a970))
* publish to the VS Code Marketplace ([#17](https://github.com/stefanpantic/local-review-vscode-extension/issues/17)) ([57a3a41](https://github.com/stefanpantic/local-review-vscode-extension/commit/57a3a41d786a8ea621e0f6cac2ada92e0123f1df))


### Bug Fixes

* remove em-dashes from user-facing text ([#7](https://github.com/stefanpantic/local-review-vscode-extension/issues/7)) ([9529f34](https://github.com/stefanpantic/local-review-vscode-extension/commit/9529f34c0c1fd8ea11a9c30d4163461a9caa9590))

## [0.0.2](https://github.com/stefanpantic/local-review-vscode-extension/compare/local-review-v0.0.1...local-review-v0.0.2) (2026-07-04)


### Features

* add iteration 1 foundation (unified local diff) ([f69c08e](https://github.com/stefanpantic/local-review-vscode-extension/commit/f69c08ec5b5ffe56dce5211d8205a550373cfabb))
* add iteration 2 (diff sources, navigation, viewed-collapse) ([969835c](https://github.com/stefanpantic/local-review-vscode-extension/commit/969835cacff3acd1c7720bbe7908243d3e869c32))
* add iteration 3 (split view, whitespace toggle, syntax highlighting) ([1ecba96](https://github.com/stefanpantic/local-review-vscode-extension/commit/1ecba96e354d61376f675520dd54c33fd67b5bfa))
* add iteration 4 (inline commenting, line drift, comments sidebar) ([975fc0c](https://github.com/stefanpantic/local-review-vscode-extension/commit/975fc0c5e2d57d0d15227256f2974bf90d7c8d3a))
* add iteration 4b (block comments & suggestions) ([5da7d08](https://github.com/stefanpantic/local-review-vscode-extension/commit/5da7d08b622f49e59e6ed460791c840428a9daf1))
* add iteration 5 (branch-tied review sessions) ([c59e91a](https://github.com/stefanpantic/local-review-vscode-extension/commit/c59e91a7e677a5217552a042965eecc829a533ee))
* add iteration 6 (structured Markdown export) ([e9cc9a7](https://github.com/stefanpantic/local-review-vscode-extension/commit/e9cc9a7fc5d5df54162fdbe3adaf1be195cc2ebd))
* add iteration 7 (intra-line diff, expand/collapse context, auto-refresh, keyboard nav) ([5ab12f1](https://github.com/stefanpantic/local-review-vscode-extension/commit/5ab12f1bbaea31f4608931b5e6ad941643429ee9))
* add tooling, CI/CD and project docs ([d5957cd](https://github.com/stefanpantic/local-review-vscode-extension/commit/d5957cd824a2ab9933aeb167787ebaefaf6ea161))


### Bug Fixes

* source-aware empty states, aligned source picker, tree-matched order ([c1185d5](https://github.com/stefanpantic/local-review-vscode-extension/commit/c1185d583b38fa4867e7cbe94a38ced00f41f6e7))
