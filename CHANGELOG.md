# Changelog

## [5.0.0](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.2.1...v5.0.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* **wireframe:** IONOS large returns to the product-frame rules (large-format.md removed; templates kept for stored runs)
* **jira-sync:** .jira-sync.json's `enforce` and `autoCreate` are ignored; ticket creation always asks first.
* loreley everywhere a person reads the name; pipeline files name the renamed skills
* uds-orchestrator is now loreley (migrates automatically; run /reload-plugins once). The pipeline team also installs loreley-agen@ionos-uds.
* **skills:** /uds-component, /uds-figma-build and /uds-verify are gone: uds-components looks components up; uds-figma build|verify <url> replaces the Figma commands. uds-usage-best-practices is now uds-components.
* **skills:** /uds-setup and /uds-audit are now the uds-setup skill's modes; the skill uds-project-setup is now uds-setup.
* **skills:** /design-system and /imagine are now the skills uds-design-system and imagine.
* **design-system:** /uds-design-system is removed; use /design-system. Old design-system page exports are no longer imported; use a UDS release.
* **uds-wireframe:** low-fidelity demonstration skill — one frame + one real feature, drawn hero prompt, feature pop-out, placeholder bars; no KitInput

### Features

* **asset-moderator,ui-core:** point every small-canvas mention at the highlight moment ([f5a7db5](https://github.com/IONOS-Web-Design-System/loreley/commit/f5a7db5794de8a5ac18428ac60174d1fb1f92192))
* **claude design:** command for claude design setup ([8d7b770](https://github.com/IONOS-Web-Design-System/loreley/commit/8d7b7700b1413a3021b2e8e1e7a95fe0e9944546))
* **claude design:** command for claude design setup ([22b42b8](https://github.com/IONOS-Web-Design-System/loreley/commit/22b42b86f08b4e68d1db0d8f658d3184deae119c))
* **design-system:** /design-system sets up any organization from a versioned UDS release ([057bfa0](https://github.com/IONOS-Web-Design-System/loreley/commit/057bfa0d9ea92cea25885ef7f996938ed95b6748))
* **design-system:** connect the public UDS docs MCP and the release folder ([6b647e0](https://github.com/IONOS-Web-Design-System/loreley/commit/6b647e029eae383f531c4b91c5a37cdbad9446e3))
* **design-system:** sync builds component props from the Storybook docgen ([7f04c2b](https://github.com/IONOS-Web-Design-System/loreley/commit/7f04c2b5069f1aa01a4820bf46761178beefcd45))
* **image:** brand vibes per spec, and one canonical candid-moment rule ([a40f1ff](https://github.com/IONOS-Web-Design-System/loreley/commit/a40f1ffc8ba0252e493415efc7fa15319936bfd8))
* **image:** camera preset catalogs per image type ([37c4ae0](https://github.com/IONOS-Web-Design-System/loreley/commit/37c4ae0e1b231a9d4f41498a5f9bce512d47ac9f))
* **image:** environment (PLACE) catalogs authored from the Figma references ([e9f6792](https://github.com/IONOS-Web-Design-System/loreley/commit/e9f67929f3f61a69cfe7b27afe0fe694cdfdf149))
* **image:** promote scenario's screen-moment content to a device-focused type rule ([3012c5e](https://github.com/IONOS-Web-Design-System/loreley/commit/3012c5e34d97fafd2282f2dc3bda2eaea020e235))
* **image:** scenario -&gt; eligible lighting presets table ([9f3d493](https://github.com/IONOS-Web-Design-System/loreley/commit/9f3d493efadc45f72474e1f1fc1e1e29a467c55e))
* **image:** shared lighting preset catalog ([7d3692e](https://github.com/IONOS-Web-Design-System/loreley/commit/7d3692ed7fac3ed3355948b5f2b495428f5d9367))
* **image:** two-axis precedence hierarchy and four-type detection rubric ([94bd009](https://github.com/IONOS-Web-Design-System/loreley/commit/94bd009d340b31714cb34bd3d4d63d3daf7963a3))
* **imagine:** ask for the copy beside the asset for every illustration request, not only small canvases ([2c673ec](https://github.com/IONOS-Web-Design-System/loreley/commit/2c673ecad557ea2a1c1f78b7bf7fad5bacc2d29b))
* **imagine:** collect the person's words instead of writing the brief; a helper script does the calls ([e0684d4](https://github.com/IONOS-Web-Design-System/loreley/commit/e0684d488467499267fbe7b525691ede76e34487))
* **ionos:** a natural cursor for IONOS large — curve, hover, press, drag, rest ([4eea432](https://github.com/IONOS-Web-Design-System/loreley/commit/4eea43222b12ca2d48e1483ab7842f0b212f0eb3))
* **ionos:** AppWindow device mode — the window is a mockup's screen, edge to edge under the bezel ([2767fc2](https://github.com/IONOS-Web-Design-System/loreley/commit/2767fc29427822fabd4f01a6015bee65b692af33))
* **ionos:** AppWindow device screens at the device's real size, filling the mockup's screen ([7c4dbc8](https://github.com/IONOS-Web-Design-System/loreley/commit/7c4dbc8ecc8834c67bb1cdf594e7404f4046259f))
* **ionos:** Bleed — full-width content inside padded cards and windows; SkeletonBar takes a percentage ([632e05b](https://github.com/IONOS-Web-Design-System/loreley/commit/632e05be2d76a87fcc766ec63196b145fc36ebbe))
* **ionos:** ChatBubble, StatusPill and ResultCard from Figma 834:19622 / 834:19620 / 834:19621 ([4588b12](https://github.com/IONOS-Web-Design-System/loreley/commit/4588b12258acfe86f84f5b2cbedc2d1870086559))
* **ionos:** CheckRows — IONOS large's tick boxes (UDS's Checkbox drops KitCheckbox's label) ([f858612](https://github.com/IONOS-Web-Design-System/loreley/commit/f8586123ca1e97790a02ab30dbea13bd262b75ef))
* **ionos:** cursor phases carry travel and since — continuous values follow the cursor's real timeline ([c345517](https://github.com/IONOS-Web-Design-System/loreley/commit/c345517e735bbf668a0168c883ec1f5a97f0499d))
* **ionos:** FocusCard (board focus card, no title row) and a compact InlineAiThinking ([9cc0dfd](https://github.com/IONOS-Web-Design-System/loreley/commit/9cc0dfd4c6893855ea7c1ab576c13690c40c3262))
* **ionos:** German hyphenation for the wrapping tile and card labels ([565989a](https://github.com/IONOS-Web-Design-System/loreley/commit/565989ae42ec886e667cfb1cfe0fbb4011c18eb4))
* **ionos:** interaction pieces — chips, menu, select, more button, drop zone, list rows, slider, accordion ([eef8638](https://github.com/IONOS-Web-Design-System/loreley/commit/eef863807b91276f3520216300650f9764db014c))
* **ionos:** IONOS large focused card hugs its content; menus open over it (focusOverlay) ([b0e8f58](https://github.com/IONOS-Web-Design-System/loreley/commit/b0e8f58a16f9a16d6d2f99d8646b8971210d8f76))
* **ionos:** large-format rule — two board layouts from MomentLayout, replacing the product frame ([4524816](https://github.com/IONOS-Web-Design-System/loreley/commit/4524816a0521365ee6f4fd28851f36ca27f17384))
* **ionos:** large-format rule round 2 — natural cursor, interactions, layouts, margins ([e8b1986](https://github.com/IONOS-Web-Design-System/loreley/commit/e8b1986d034c7bfaa6f2ba4aeb27bd75700c6723))
* **ionos:** MomentLayout — the large-format layouts own their arrangement, canvas and entrances ([636a0ef](https://github.com/IONOS-Web-Design-System/loreley/commit/636a0efe9ae5d414909f5bd6ab4f900ff0ae1e1e))
* **ionos:** MomentLayout geometry — the approved arrangements per canvas shape ([1c5c4e7](https://github.com/IONOS-Web-Design-System/loreley/commit/1c5c4e7ed8b7784d6d4c42742ab441119127a985))
* **ionos:** PromptWindow typing — prompt-simple starts from a minimum pill, prompt-full keeps its width ([3b7922b](https://github.com/IONOS-Web-Design-System/loreley/commit/3b7922b1eacb108944bc15e4d1b047f97c193880))
* **ionos:** R19 — the AI ChatBubble thinks with three dots, grows and streams its reply ([8e15da4](https://github.com/IONOS-Web-Design-System/loreley/commit/8e15da498e9825fbc366adf9b593d7960c0d3ac1))
* **ionos:** R21c — DeviceApp owns a listed mockup's physics; codegen copies the row's values ([0072d7a](https://github.com/IONOS-Web-Design-System/loreley/commit/0072d7ab93638871d51fbe93da237e366697de1f))
* **ionos:** R21d — list and dashboard screens fill by construction; a chat's history is grey ([0f99954](https://github.com/IONOS-Web-Design-System/loreley/commit/0f999540f66ba7f15ff0db22a9a85c351da21654))
* **ionos:** R21f — device screens at the template scale by default (low fidelity); real points for high fidelity; dashboards grow codegen's chart ([bb4c485](https://github.com/IONOS-Web-Design-System/loreley/commit/bb4c4855bdbc1af2f1811420341221bc02578a8b))
* **ionos:** six condensed site and app layouts for the window behind the card ([984e311](https://github.com/IONOS-Web-Design-System/loreley/commit/984e311f508396b04d9ee12ce266be82f7a18cdb))
* **ionos:** text that never clips — the template's HeadRow, a two-line result subtitle and context title, copy-true control labels ([1b66cf8](https://github.com/IONOS-Web-Design-System/loreley/commit/1b66cf80b0e40615ce381320bfa41697ce5ce126))
* **ionos:** the context card's row — an accessible icon, the context's words, a quiet cue and settle ([4ce4157](https://github.com/IONOS-Web-Design-System/loreley/commit/4ce4157b07aee7ba2c510945254ed8b8c7f61e8f))
* **ionos:** the thinking lines animate themselves on one template clock ([e19d3ea](https://github.com/IONOS-Web-Design-System/loreley/commit/e19d3ea79aa14eb48ba651a7ff422c458ffda0e3))
* **ionos:** the thinking process writes on and breathes — no sweep, no shifting gradient ([622fcb3](https://github.com/IONOS-Web-Design-System/loreley/commit/622fcb331ed174529e515d1deaa58a0e1959ba93))
* **jira-sync:** baseBranch for git-flow repos, and JIRA_AUTOMATION_TOKEN ([1d8e20d](https://github.com/IONOS-Web-Design-System/loreley/commit/1d8e20dc97b2e2b7e9bd52873b89973ec3979a17))
* **jira-sync:** drafts before any ticket write; no comments unless allowed ([4da1089](https://github.com/IONOS-Web-Design-System/loreley/commit/4da1089d5c34ec683441693ad5936ab39b4bd367))
* **jira-sync:** hooks move the ticket's status themselves ([4eaf34a](https://github.com/IONOS-Web-Design-System/loreley/commit/4eaf34a4d8666650b1a28822ba974d3bddf71524))
* **jira-sync:** Jira status sync joins loreley-agen ([9514038](https://github.com/IONOS-Web-Design-System/loreley/commit/9514038e50aa51cc0fdee84313c84b50b3a563fd))
* **motion:** one moment per tile, a quiet background, state layouts move their context ([ab9f540](https://github.com/IONOS-Web-Design-System/loreley/commit/ab9f540f4199ce3867a4e6fd31baf8d30ab28136))
* **movements:** set-up opens on the input the copy names — its value types into a TextField, then the steps tick ([267f067](https://github.com/IONOS-Web-Design-System/loreley/commit/267f067908a094bca9045403ab2e147b1e66bd40))
* **movements:** wide and slim canvases keep one centred, partly stacked group — the context rides the card's edge, the sides stay empty ([2d0265d](https://github.com/IONOS-Web-Design-System/loreley/commit/2d0265d7b3d412a66689d59a735a12ac3ee7f82d))
* **org:** generate the internal marketplace for Owner rollout ([4dfb3bc](https://github.com/IONOS-Web-Design-System/loreley/commit/4dfb3bc493d35e4dce7d7a205f412ffa9d3bfeb6))
* **persona:** persona reference fragments, no-twins gate section, personaRefs docs ([d9d892a](https://github.com/IONOS-Web-Design-System/loreley/commit/d9d892ab978eabfe1a0c5f5972f533d160b189a9))
* **persona:** supporting-cast catalogs for the invented people beside a persona ([a9bbb05](https://github.com/IONOS-Web-Design-System/loreley/commit/a9bbb05325278dc6f1f448a52ca3aae106229b29))
* **planner:** an illustration feature names the feature, not the composition ([dd038af](https://github.com/IONOS-Web-Design-System/loreley/commit/dd038af756f03a6512b51ab5a3fb3a3dbb1b421d))
* **prompt-window:** IONOS adopts the new prompt-window design; submit is always the filled paper plane ([e55656e](https://github.com/IONOS-Web-Design-System/loreley/commit/e55656e558df8c764b2eafef276c7cbb86772d7d))
* **prompt-window:** STRATO floating AI prompt design + rule + prompting animation ([d6198a5](https://github.com/IONOS-Web-Design-System/loreley/commit/d6198a5ddc550cf7a7deb478817794b777806811))
* **remotion:** the motion and text-rendering rule is an animation's (`motion: [animation]`) ([3af03e9](https://github.com/IONOS-Web-Design-System/loreley/commit/3af03e9406b7e5f1c88564754b454ae9b852511e))
* **rules:** illustration images — planner field and codegen placement (IONOS, STRATO) ([a0082a9](https://github.com/IONOS-Web-Design-System/loreley/commit/a0082a9e481790f05e28e8ff30257360169c8ea3))
* **rules:** IONOS illustration pieces — chat, status, result and device mockups picked by the screen ([2f51e7f](https://github.com/IONOS-Web-Design-System/loreley/commit/2f51e7f493366fd252df14e9afc303bdc6b69aaa))
* **rules:** IONOS moment in app on a device is framed by the listed catalog mockup ([613affe](https://github.com/IONOS-Web-Design-System/loreley/commit/613affebe89b66c3b49cbd5a0f85b659562197a3))
* **rules:** IONOS small-format — four layouts from the IONOS pieces ([0b72918](https://github.com/IONOS-Web-Design-System/loreley/commit/0b729181e2fa2de2f60e8cdbea1248ccfba296f0))
* **rules:** IONOS small-format motion per layout; AI-animation templates are for larger canvases ([11f9710](https://github.com/IONOS-Web-Design-System/loreley/commit/11f9710022d47665c1454cd04cb1b6e9b2db5b86))
* **rules:** one shared owner for device mockups — device-mockups.md (physics) and device-choice.md (which mockup), for every brand ([75d5953](https://github.com/IONOS-Web-Design-System/loreley/commit/75d595342938b02a0f103e7a255a015d9e757ef0))
* **rules:** the IONOS pieces rule is the one device-choice table; its gaps filled ([f06133c](https://github.com/IONOS-Web-Design-System/loreley/commit/f06133cdce83db75f51e1b9f4cf66c1301de7830))
* **rules:** the shared Figma cursor is the only pointer, for every brand; Unlimited example names the M badge ([d5a6271](https://github.com/IONOS-Web-Design-System/loreley/commit/d5a627183850d981273d311a6a270b6e5050dfb6))
* **showroom:** strato personas rewritten from turnaround sheets with personaRefs ([4391cbf](https://github.com/IONOS-Web-Design-System/loreley/commit/4391cbfc021f0008279ee3cc511853012e98808d))
* **skills:** /imagine and /design-system are skills (imagine, uds-design-system) ([2cd7222](https://github.com/IONOS-Web-Design-System/loreley/commit/2cd7222202e7e994ea7062d2c062f3bc1ee4a2e6))
* **skills:** uds-components points to the UDS sources; uds-figma for build and verify ([c24d5fa](https://github.com/IONOS-Web-Design-System/loreley/commit/c24d5fa8588af95641002fcfad97016f47d93a0f))
* **skills:** uds-setup — one skill for new projects, audits and troubleshooting ([c61b62e](https://github.com/IONOS-Web-Design-System/loreley/commit/c61b62ef594a7ff64b1e3a4fa263eade0ce5c5f2))
* **small-format:** a badge keeps the brand product icon; labels are the body's own words; the hybrid badge is a slot ([0de95f0](https://github.com/IONOS-Web-Design-System/loreley/commit/0de95f0115a8f1bac894432bc4c57ede611818a4))
* **small-format:** state layouts — badge, station, cover, centre — chosen from the copy ([307156d](https://github.com/IONOS-Web-Design-System/loreley/commit/307156d7967b9092f0d03e40eaa0d542326d3919))
* **stage:** character frame + pair slots placed and clamped on any canvas ([ba87648](https://github.com/IONOS-Web-Design-System/loreley/commit/ba87648c9c7203c546a0cc6e9f7a815765bb23cb))
* **stage:** each product's key moment drives its foreground; no moment = empty; icons float ([720aead](https://github.com/IONOS-Web-Design-System/loreley/commit/720aead933737732db5af16ed05c63fb52f1cf0b))
* **stage:** each STRATO product pins its stage card type and frame image; the icons card is spelled out ([e476f5a](https://github.com/IONOS-Web-Design-System/loreley/commit/e476f5a30238b0c90d068011f02fb8b41fcc44de))
* **stage:** StageCard/StageBadge — the stage glass card on the shared AI material ([1a8ed5f](https://github.com/IONOS-Web-Design-System/loreley/commit/1a8ed5f7fb8065c70ef2d25510e6220cdfe06823))
* **stage:** StagePair — the pair's two boxes in the character frame ([cccbed6](https://github.com/IONOS-Web-Design-System/loreley/commit/cccbed6f2dd475a0c5d5434d8186adbd64f3ee1d))
* **stage:** StageTile and a data-URI glyph renders as a white masked icon, not text ([3a3426e](https://github.com/IONOS-Web-Design-System/loreley/commit/3a3426ecda3c353849029d7ffb7d25dbd33303e7))
* **stage:** the stage frame shows the product in use for the person on stage's business ([4928457](https://github.com/IONOS-Web-Design-System/loreley/commit/492845798634ae4464c311f9243940d9cab5ed4e))
* **stage:** the STRATO stage foreground rule (four types, three background kinds) ([d64be16](https://github.com/IONOS-Web-Design-System/loreley/commit/d64be16f734e7de723baeaa432d8c7ddc43e897e))
* **stage:** three layers and the Figma character pop-in ([d513cd8](https://github.com/IONOS-Web-Design-System/loreley/commit/d513cd83490cba2aa9dfeb8f1e436322fc5aa84b))
* **strato-ai:** one AI material at the Subtle level; the prompt window reads it ([6cfb4cc](https://github.com/IONOS-Web-Design-System/loreley/commit/6cfb4cc558f465f880bfeba78ed9dc121c0cc5d5))
* **strato-stage:** Figma-sourced stage geometry, fit and interface slots ([2bab03c](https://github.com/IONOS-Web-Design-System/loreley/commit/2bab03c3d981606169916a808f4e655fead1c3c8))
* **strato-stage:** option-B motion, layer list and StratoStage component ([5b05611](https://github.com/IONOS-Web-Design-System/loreley/commit/5b05611c2b97be5f5db23efbc27d7a471f069e6d))
* **strato-stage:** prompt-window leg canvas with glow room ([93024f6](https://github.com/IONOS-Web-Design-System/loreley/commit/93024f62f8e2563779f0827c2cb49976f707ddcb))
* **strato-stage:** the waist sits on the content bottom (8 % margin), head-to-waist 588 ([ace7913](https://github.com/IONOS-Web-Design-System/loreley/commit/ace7913fc624eeb738adebfe84e8035e3e070469))
* **strato-stage:** waist-up placement, never clipped, portrait growth ([214edfa](https://github.com/IONOS-Web-Design-System/loreley/commit/214edfa97f67bf52e2c637f4c89d55b55b442170))
* streamline illustration briefs — /imagine keeps the person's words, the planner names the feature not the composition ([83e1a1e](https://github.com/IONOS-Web-Design-System/loreley/commit/83e1a1ec3e39869fa78ae4572de2955cbbeb6515))
* **style-guide,ui-core:** STRATO AI concept from UDS core 0.42 — blue→cyan with a white label ([f544e5a](https://github.com/IONOS-Web-Design-System/loreley/commit/f544e5a7dc78bb9ed9e006dcb2b0b8bd9e72b3a8))
* **templates:** each app frame fills its window; the Console's S window and the cards' boxes are CompactFrame's; the customer's site keeps clear of its mobile view (Task 6g) ([58194b2](https://github.com/IONOS-Web-Design-System/loreley/commit/58194b28d7245b4d4a904ab38ec03835cd5eb2cc))
* **templates:** every app-frame text slot has a measured budget and shows its words whole at it (Task 6g) ([78c33ae](https://github.com/IONOS-Web-Design-System/loreley/commit/78c33aeeb78daecb9b0a991684897f242508d1f1))
* **templates:** IONOS AiThinkingCard (process/result, open body) and SubContentCard (dark/light) ([c12c2ba](https://github.com/IONOS-Web-Design-System/loreley/commit/c12c2ba093d22cc3bcba24bf0b6b4084155fe1b7))
* **templates:** IONOS AiTile and the illustration button (default/ai) ([bc9c9cc](https://github.com/IONOS-Web-Design-System/loreley/commit/bc9c9cc5578b91575c5aee3ae2e73ac1868851ab))
* **templates:** IONOS BrowserWindow and AppWindow ([7d8bc90](https://github.com/IONOS-Web-Design-System/loreley/commit/7d8bc904a20ef6f22f314a6c992602c02664f7c0))
* **templates:** IONOS illustration constants and shared parts (skeleton bar, AI text lines, badge slot) ([5141666](https://github.com/IONOS-Web-Design-System/loreley/commit/514166618befbb9095267d3f417f625860c3838b))
* **templates:** IONOS InlineAiThinking (plain/focused) ([3fdb484](https://github.com/IONOS-Web-Design-System/loreley/commit/3fdb484544100baed8696d98bc8400cda6ce9cef))
* **templates:** MomentLayout `movement` — a default floating arrangement per movement; pieces, contexts and a re-anchored result stay on the board; the floor grows away from the context ([30f996f](https://github.com/IONOS-Web-Design-System/loreley/commit/30f996fb8ab930d7169265507302b5379759514c))
* **templates:** MomentLayout place override (focus/context/result rects, drops, floating pieces) and the focus canvas floor ([5caec6f](https://github.com/IONOS-Web-Design-System/loreley/commit/5caec6f5432e3c52ce997fc4c8d690506761cfd5))
* **templates:** photo slots for an illustration's images on IONOS large; contract words within budget (Task 7, R51/R53) ([2d36881](https://github.com/IONOS-Web-Design-System/loreley/commit/2d368812d75fca4c89806d960aebe405c33f1b69))
* **templates:** the IONOS large app-frame layouts, highlight cards and compact window (Task 6c) ([cbd166c](https://github.com/IONOS-Web-Design-System/loreley/commit/cbd166c0b79f3ea6868430daf194f8c2db58d532))
* two plugins, loreley and loreley-agen, in the ionos-uds marketplace ([3b75dd7](https://github.com/IONOS-Web-Design-System/loreley/commit/3b75dd74c9daa0beb17885734ec6c237166a0e81))
* **uds-design-system:** add usage best practices page to every synced system ([b8c1dc2](https://github.com/IONOS-Web-Design-System/loreley/commit/b8c1dc2d008f5d4a4f89b7d7a10eae97e18a0c32))
* **uds-design-system:** other-organization setup and shadow build checks ([db77de6](https://github.com/IONOS-Web-Design-System/loreley/commit/db77de63a8d3b1c846c8ebd40a990c474345a70d))
* **uds-image:** author treatment preset rule files (portrait/avatar/scenario/device-focused) ([3a8cf31](https://github.com/IONOS-Web-Design-System/loreley/commit/3a8cf3192ce8686df3cdb93b9248c4df43a9bc33))
* **uds-image:** both reference-image roles become context, not TypeScript ([c8a040e](https://github.com/IONOS-Web-Design-System/loreley/commit/c8a040e7bcc18c4238b9d6cd788e02a77e607def))
* **uds-image:** daylight DIRECTION replaces the light-opening vocabulary ([c2c687f](https://github.com/IONOS-Web-Design-System/loreley/commit/c2c687f91465ca1660a6a2286f8e02c426f0c17e))
* **uds-image:** eight home-office rooms and a brightness dimension ([65287d0](https://github.com/IONOS-Web-Design-System/loreley/commit/65287d06ccb5847803301ba17029666e76e4e4fb))
* **uds-image:** request-cue lexicon that gates the treatment menu ([63ec469](https://github.com/IONOS-Web-Design-System/loreley/commit/63ec469f2fd5ed46e08498bc39e407df10007efa))
* **uds-image:** tag light openings so environment can narrow lighting ([a1b452f](https://github.com/IONOS-Web-Design-System/loreley/commit/a1b452fff15b9a5e4ab6a35bc7a0a4fec8106175))
* **uds-image:** the # Task block and the shot-framing clauses become context ([4b682af](https://github.com/IONOS-Web-Design-System/loreley/commit/4b682afa140a2f5a9bde8b2ea893a68be7ba288b))
* **uds-image:** the grounding rule becomes context, not TypeScript ([c2c6b90](https://github.com/IONOS-Web-Design-System/loreley/commit/c2c6b905eb32b27ff72c3ce0b86d13e3420b97f4))
* **uds-image:** the grounding-disabled override becomes context, not TypeScript ([667b44b](https://github.com/IONOS-Web-Design-System/loreley/commit/667b44b41111d3e20356948b5b94a85e125d7b11))
* **uds-image:** the persona/no-persona framing becomes context, not TypeScript ([a636056](https://github.com/IONOS-Web-Design-System/loreley/commit/a636056bcf9a0171e520de14e2c93ce1a33823af))
* **uds-image:** the photographic-treatment INSTRUCTION becomes context ([2f0c3ae](https://github.com/IONOS-Web-Design-System/loreley/commit/2f0c3ae1c1db8d91e1bd7f22de5128882f08b806))
* **uds-image:** the pinned-image-type block becomes context, not TypeScript ([6e1a796](https://github.com/IONOS-Web-Design-System/loreley/commit/6e1a796bf79e6cc2efdbe461b2be0e7b4dffec44))
* **uds-interface:** high-fidelity skill — realistic content, layout patterns, interface anatomy, device screen, interaction motion ([cc38fce](https://github.com/IONOS-Web-Design-System/loreley/commit/cc38fced2446cc0db71487540bd08dffe0220fca))
* **uds-style-guide:** IONOS and STRATO visual language for designs and prototypes ([45f5ce0](https://github.com/IONOS-Web-Design-System/loreley/commit/45f5ce017b7cf7aa71b37a2fdefd1b789a73b9eb))
* **uds-ui-core:** shared base skill — template, embeds, product-pop-out, frame colours, wide format (moved from uds-wireframe) ([91624e1](https://github.com/IONOS-Web-Design-System/loreley/commit/91624e186b13556904b8d41d54013143ba3e1efe))
* **uds-wireframe:** AI prompts type into the kit's AI prompt bar (KitSearchInput ai) ([91188e7](https://github.com/IONOS-Web-Design-System/loreley/commit/91188e7fa661513e5c6f84600cf30747b7c51163))
* **uds-wireframe:** interface elements come from the frame-safe UDS kit (./kit) ([545a95e](https://github.com/IONOS-Web-Design-System/loreley/commit/545a95e90ca05382e38165490e1dd2c0073c1ca6))
* **uds-wireframe:** low-fidelity demonstration skill — one frame + one real feature, drawn hero prompt, feature pop-out, placeholder bars; no KitInput ([f9ca3ba](https://github.com/IONOS-Web-Design-System/loreley/commit/f9ca3bae8afafce979f2116e264e8bfc6374a7e9))
* **uds-wireframe:** PromptWindow is THE AI prompt template (in-flow placement, strato); compact density + spacing tokens ([f7f2af5](https://github.com/IONOS-Web-Design-System/loreley/commit/f7f2af504f29d2f926b478c7dcb5668c704e4f25))
* **ui-core,wireframe:** frames keep their real shape, the canvas crops them around the pivot ([6c42da3](https://github.com/IONOS-Web-Design-System/loreley/commit/6c42da3b3e0974cdc9962fe1a27e18cb2aa732f9))
* **ui-core:** IONOS ContainerShell template (Figma IONOS Config: shell, rail, function-area containers) ([254568d](https://github.com/IONOS-Web-Design-System/loreley/commit/254568dd334d550032571b439e26839cca1df318))
* **wireframe:** adopt prompt diet set B, the IONOS large brand digest large-brand.md; the small window is the Console's (Task 6f) ([4fa1ff6](https://github.com/IONOS-Web-Design-System/loreley/commit/4fa1ff68f674452e4ce9395db858e1dd8723867d))
* **wireframe:** IONOS large — pass the brief's movement as `movement`; the gather example uses it ([2348265](https://github.com/IONOS-Web-Design-System/loreley/commit/2348265f2e1b592c4abbb04b299b5d568ccc4563))
* **wireframe:** IONOS large app-frame layouts rule; frame-choice.md places every frame with CompactFrame (Task 6d) ([917921e](https://github.com/IONOS-Web-Design-System/loreley/commit/917921e8188ba4b06291790bc065771d2cc15222))
* **wireframe:** IONOS large frame choice — AppWindow for AI and dashboards, ContainerShell for hosting, non-AI and customer sites ([dc7f388](https://github.com/IONOS-Web-Design-System/loreley/commit/dc7f38889b7e9abb604e271ac304579c821673bb))
* **wireframe:** IONOS large movements — the families stay, the movement fills them; place, beats per movement, words in the sentence ([4c82fee](https://github.com/IONOS-Web-Design-System/loreley/commit/4c82fee0a6fab9a16b6f7605246aeb6512940297))
* **wireframe:** IONOS large returns to the product-frame rules (large-format.md removed; templates kept for stored runs) ([bd9eb2a](https://github.com/IONOS-Web-Design-System/loreley/commit/bd9eb2ae617a3c96701467b9a6d31155016cb8e1))
* **wireframe:** IONOS small — a numeric "Key moment by movement" table; cap 13,500 → 15,000 by the formula ([6c9bdd7](https://github.com/IONOS-Web-Design-System/loreley/commit/6c9bdd730e95f2c5d5d2b645f9dbd4ef45c70327))
* **wireframe:** IONOS small and large rules cut per reader — hybrids read no movement text, the planner no code ([b42dd93](https://github.com/IONOS-Web-Design-System/loreley/commit/b42dd93768f8b22b5a03c38576b94c791a467b5d))
* **wireframe:** IONOS small movements — the families stay, the movement fills them; beats per movement; the AI default goes ([561419e](https://github.com/IONOS-Web-Design-System/loreley/commit/561419e7e18e95f176d5e8c9be460bd0df6b0ccf))
* **wireframe:** movements — the words contract for codegen, each movement's words in order, its arrangement per class; no copy verb, no button ([88d7a36](https://github.com/IONOS-Web-Design-System/loreley/commit/88d7a36422b6361060ed54d8c82d6e6c5b08632d))
* **wireframe:** movements rule cut per reader — `omit:` blocks, a Stills table, a per-class every-movement row ([7a5b94d](https://github.com/IONOS-Web-Design-System/loreley/commit/7a5b94d37de1f7234f7af64fccc56b4cf5464e21))
* **wireframe:** non-IONOS movements — the small sentence names movement and words, a technique per movement, the words exception, siblings share the look ([09936aa](https://github.com/IONOS-Web-Design-System/loreley/commit/09936aa30644a2f61dd09e1221354545a3312ad4))
* **wireframe:** one shared motion-choreography rule for every animation ([6a32a84](https://github.com/IONOS-Web-Design-System/loreley/commit/6a32a84467fbdc74fc45184aba2a3dfabb301732))
* **wireframe:** prompt diet set A: frame-choice.md replaces the pre-12-07 frame rules; large-hybrid.md for photo hybrids ([6dc7d30](https://github.com/IONOS-Web-Design-System/loreley/commit/6dc7d3010652f09e7654f360574dfea183cfb535))
* **wireframe:** shared movements rule — twelve movements every low-fidelity illustration draws from ([bc17328](https://github.com/IONOS-Web-Design-System/loreley/commit/bc17328f7fa461fa6931c6803d5e2b5081349b37))
* **wireframe:** small canvases draw a highlight moment — one shared rule, colours from tokens ([132d37c](https://github.com/IONOS-Web-Design-System/loreley/commit/132d37c1f574597d83129c8138dcb7c61beab0c2))
* **wireframe:** small-format motion — story with a climax, UI interaction, icon story with background motion ([57c10b0](https://github.com/IONOS-Web-Design-System/loreley/commit/57c10b0b818ab14f4648f3dd7c0d5138f472e146))
* **wireframe:** STRATO small-format rule ([f6469ad](https://github.com/IONOS-Web-Design-System/loreley/commit/f6469ad771591e94a84b353330fa5718ef7886a5))
* **wireframe:** the small-format sentence names its type; brand product icons as the hero ([8a47dcd](https://github.com/IONOS-Web-Design-System/loreley/commit/8a47dcdf3cf4548099fa45194436cb8a99cfae9f))


### Bug Fixes

* **ai-animations:** the AI CTA template follows KIT.md (glow resting, loading + loadingSince) ([93c6c12](https://github.com/IONOS-Web-Design-System/loreley/commit/93c6c12b3d4db579076c15f51053e8d35fb70250))
* **asset-moderator:** drop the second (physical-anchor) landscape-safety bullet ([e2326b9](https://github.com/IONOS-Web-Design-System/loreley/commit/e2326b9f414bb7f9c1827fc2397e9d89ad7b1412))
* **ci:** launch the layout tests' Chrome with --no-sandbox — ubuntu-24.04 runners abort its sandbox with SIGTRAP ([da1f58a](https://github.com/IONOS-Web-Design-System/loreley/commit/da1f58a03e9eef8ce343309d25b3454689500f8f))
* **craft:** make persona vs feature precedence field-explicit ([e16fcee](https://github.com/IONOS-Web-Design-System/loreley/commit/e16fcee68cddde2f8573e1ad8af42a56435dc58f))
* **design-system:** check and update read Claude Code's file listing; setup finds the team's reference system; releases ship no agent-instruction files ([0e7c9df](https://github.com/IONOS-Web-Design-System/loreley/commit/0e7c9df95d08c8990fa948c5f73425ecbe98ab67))
* **evals:** re-point uds-image evals.json at shared-image-type-portrait ([e2e1004](https://github.com/IONOS-Web-Design-System/loreley/commit/e2e100444815a409bd491e6d624a1fb86ba9c5a1))
* **gate:** judge persona duplicates by face and hair, never by clothing ([1da8c46](https://github.com/IONOS-Web-Design-System/loreley/commit/1da8c46bcb98c2b878dfcadba72d7b51f57a5dfe))
* **guards:** accept both knob spellings, and revive the check the rename killed ([6c289b3](https://github.com/IONOS-Web-Design-System/loreley/commit/6c289b368f83a666ba16a65da72f1e022e17ed84))
* **guards:** assert the comment-strip PROPERTY, not one spelling of it ([d24d025](https://github.com/IONOS-Web-Design-System/loreley/commit/d24d02507230e1812da195a436db850c8a62ab96))
* **guards:** check-frame-choice rule 6 keeps the cuts in the files the reset's rules replace (R28) ([04c2345](https://github.com/IONOS-Web-Design-System/loreley/commit/04c23455aba0195e0ae34afbc4012286d92aa81a))
* **image:** pad lighting-by-scenario cells for curation slack, differentiate evening/night ([0cf2dff](https://github.com/IONOS-Web-Design-System/loreley/commit/0cf2dff2bd41d86dc7db3c00a1cc4c1d3ada9c83))
* **image:** restore device anchor dropped from over-shoulder-eye-level ([8153457](https://github.com/IONOS-Web-Design-System/loreley/commit/815345731a6d2cbd820d92841a9f90ed79e74dcb))
* **image:** scope the cropped/blurred-person bullet to patterns A-C ([592b4da](https://github.com/IONOS-Web-Design-System/loreley/commit/592b4daf9341d36a2fc487f7fff507f2cbc12193))
* **imagine:** find the script under zsh, and never a stale uds-orchestrator copy ([90cc0cb](https://github.com/IONOS-Web-Design-System/loreley/commit/90cc0cb0eadacdc6d307e2960c8e9547ab0062fc))
* **imagine:** repoint the stale image-type-*.md glob at shared-image-type-*.md ([04a2a13](https://github.com/IONOS-Web-Design-System/loreley/commit/04a2a134b58b09bb9f4e94183456664fcb528b6a))
* **ionos:** `end` stays in the head row; the result title wraps and its card is reserved; the clearance holds with a taller card ([55bbd89](https://github.com/IONOS-Web-Design-System/loreley/commit/55bbd894c69bb292f5fb22638fb1c333b6a28b1b))
* **ionos:** a context title takes a third line before it is cut; the planner's title ≤ 3 words and ≤ ~20 characters ([4ef9fe3](https://github.com/IONOS-Web-Design-System/loreley/commit/4ef9fe3a6651a8cf3d95fc4e2b8f9a232cf50964))
* **ionos:** a window resets the inherited Bleed inset to what its own body applies ([2c2e678](https://github.com/IONOS-Web-Design-System/loreley/commit/2c2e678137dd801aecf042f7d121f2bf220c2a16))
* **ionos:** AiThinkingCard glow breathes when AiTextLines is among its children, not only with no children ([f4113f3](https://github.com/IONOS-Web-Design-System/loreley/commit/f4113f393e1e32bb647f539e943ea242c57d07fa))
* **ionos:** AppWindow on a phone keeps the top and bottom safe areas clear ([0e6838a](https://github.com/IONOS-Web-Design-System/loreley/commit/0e6838ae5649b696b14d8a2acaeb2d7ac04507eb))
* **ionos:** AppWindow's logo and product name sit on one baseline ([954a21c](https://github.com/IONOS-Web-Design-System/loreley/commit/954a21c43323c3cfed417186c14e539dbe9523c5))
* **ionos:** BadgeSlot opts out of preflight max-width; every ai-badge placement uses BadgeSlot in a 0x0 anchor ([55e77d0](https://github.com/IONOS-Web-Design-System/loreley/commit/55e77d0ea4766c8727bdf62a58682a0313517891))
* **ionos:** booking columns compact top-aligned, dark hero gradient opt-in, muted day token ([d29a967](https://github.com/IONOS-Web-Design-System/loreley/commit/d29a9679082fa3cfe872978185d5ef916f4e77f6))
* **ionos:** booking service list is natural-height cards, right column clips ([1586109](https://github.com/IONOS-Web-Design-System/loreley/commit/1586109be991b7e2002da5bc0f242cce7536ac14))
* **ionos:** ChatBubble with an empty or whitespace-only text draws the skeleton, as with no text ([c1bfb8e](https://github.com/IONOS-Web-Design-System/loreley/commit/c1bfb8ec6f6c9e2e8d2374b406c2ae111ded51bb))
* **ionos:** cursor review round 1 — carry enters with the card, entry outside the card, arrivals after landing, carry clamp ([7321c2b](https://github.com/IONOS-Web-Design-System/loreley/commit/7321c2bf3ba17d3e27a6965cd5e4e44ed7604f9f))
* **ionos:** cursor tip ~90% across, ~85% down the button (clear of a wide label) ([80e5de3](https://github.com/IONOS-Web-Design-System/loreley/commit/80e5de3b11619382dc5f8b1d5e7d9251d168f7eb))
* **ionos:** file pills hug their label; the cursor tip rests at the button's lower right, off the label ([4b5ec32](https://github.com/IONOS-Web-Design-System/loreley/commit/4b5ec328edce0cd907b5b5430b34e0913833d266))
* **ionos:** fit the cursor's arrivals into the clip — the rest by the Hold, never past the last frame ([bf0b05b](https://github.com/IONOS-Web-Design-System/loreley/commit/bf0b05bba56f7bd70c9cc26c5ab20e5d00ba4bf8))
* **ionos:** hyphenation leaves acronyms, addresses, file names and versions whole ([60c2cc0](https://github.com/IONOS-Web-Design-System/loreley/commit/60c2cc045b0080659ed5ef2a7e193f8226a2aa9f))
* **ionos:** IllustrationButton centres the label's cap height on both axes ([1d69216](https://github.com/IONOS-Web-Design-System/loreley/commit/1d69216a425e519a59a7d33dd9a6c93d302212db))
* **ionos:** InlineAiThinking's thinking beat starts at 25%, as the motion rule's beat says ([2fe42ee](https://github.com/IONOS-Web-Design-System/loreley/commit/2fe42eeb860222f1b32e67597419f8e623470908))
* **ionos:** IONOS large 9i fix round — precedence (3) agrees with R7; the small chat card keeps the request on two lines ([ca41000](https://github.com/IONOS-Web-Design-System/loreley/commit/ca4100099aaecd38c76fe31b94f4e1dd5dafef8d))
* **ionos:** IONOS large 9i fix round 1 — TextField keeps the typing head in view and takes an unset value; rule wording ([6b69967](https://github.com/IONOS-Web-Design-System/loreley/commit/6b69967529a946eeed2fde0d029862f9eeb0de8c))
* **ionos:** IONOS large 9j fix round — b.h stays the slot's height (FocusCard's limit by context); neutral placeholders in a MomentLayout window ([5bed5dd](https://github.com/IONOS-Web-Design-System/loreley/commit/5bed5ddf6e1d4fd41dc859579125d0df16784393))
* **ionos:** IONOS large cursor rest keeps off the result card's title ([1d4ab14](https://github.com/IONOS-Web-Design-System/loreley/commit/1d4ab144437c596bd87a56b5b8377844b56126ce))
* **ionos:** IONOS large result card overlaps the hugging card's padding at most, never its content ([250701d](https://github.com/IONOS-Web-Design-System/loreley/commit/250701dda824009a9fe4dbd3dd7d8ca55d385370))
* **ionos:** IONOS large round 2c — drawn TextField, cursor rest, ChatBubble lines, DeviceApp file, no "IONOS IONOS" ([994e447](https://github.com/IONOS-Web-Design-System/loreley/commit/994e4479d7e56af6cd669e9b3fa0f562a0844e15))
* **ionos:** IONOS large round 2d — the focused card fits its content and grows within the canvas; neutral placeholders ([6910887](https://github.com/IONOS-Web-Design-System/loreley/commit/6910887d3b17cb5c70f91dafd21d63fe964fe7b3))
* **ionos:** IONOS large round 2e — a copy with no action is a show moment (no button, cursor or invented verb) ([a876e93](https://github.com/IONOS-Web-Design-System/loreley/commit/a876e93449b083ecd205ddc6d18f05e243bcef71))
* **ionos:** keep uds-wireframe SKILL.md byte-identical — every low-fidelity prompt inlines it ([33e4a00](https://github.com/IONOS-Web-Design-System/loreley/commit/33e4a0060ad6fdbe9a14c836fb083ccc89cce1dd))
* **ionos:** large round 2 fix wave — straight held drag, pinned interaction metrics, list-type fit, BookingSplit photo ([eaf52f8](https://github.com/IONOS-Web-Design-System/loreley/commit/eaf52f8af2baa3409ca40450e4ec81aa7b025ff7))
* **ionos:** large-format rule — a brand interaction's outcome fades in on the action's since ([9a7a7d1](https://github.com/IONOS-Web-Design-System/loreley/commit/9a7a7d1a288b8ea26eab73eddb617ffdea286118))
* **ionos:** large-format rule — a kit control in the focused card; it replaces the hybrid embed geometry ([88024cd](https://github.com/IONOS-Web-Design-System/loreley/commit/88024cd4e9225ce86b5b2b6fcac76616414ccb8c))
* **ionos:** large-format rule — a result card only when the sentence names one (the gate's wording) ([90eccfa](https://github.com/IONOS-Web-Design-System/loreley/commit/90eccfa2afe3580ba39fcd7d9f46c958ad639058))
* **ionos:** large-format rule — continuous values follow the cursor's travel and since ([a345b35](https://github.com/IONOS-Web-Design-System/loreley/commit/a345b3560c5e134ade8b722fc38cbdd135ccb4d2))
* **ionos:** large-format rule — layout precedence, a typechecking example, the context row, cursor and loop ([763e36d](https://github.com/IONOS-Web-Design-System/loreley/commit/763e36d2fed3567ec802b5ae71b456b38eb5a059))
* **ionos:** large-format rule also replaces embed-inline-asset; budget 12,500 ([162130c](https://github.com/IONOS-Web-Design-System/loreley/commit/162130cd487a6184a780f732e4bf37b7aa695043))
* **ionos:** large-format rule review cleanup — brand timeline example, tie-breaks, plain AppWindow, trims ([a05279c](https://github.com/IONOS-Web-Design-System/loreley/commit/a05279c774ae1fa0c8ae986962d00b9e962be16b))
* **ionos:** MomentLayout loop exit, light-scheme board, badge and result only with a focus ([33bcbd1](https://github.com/IONOS-Web-Design-System/loreley/commit/33bcbd183abdd7b4c0888cccc12e22fecdc9b2b4))
* **ionos:** MoreButton is the approved ghost button; accordion open title blue; clamp NaN ([d022b59](https://github.com/IONOS-Web-Design-System/loreley/commit/d022b59ac0a9a3bd61042e38f3ef741cbd9f1a82))
* **ionos:** no bold Overpass — the card title, ai-tile label and app name are SemiBold 600 ([0a85d25](https://github.com/IONOS-Web-Design-System/loreley/commit/0a85d25e3796e67437da14e959a6b7e1a9af69ea))
* **ionos:** no settle check on `protect`'s context card either ([7e2eb50](https://github.com/IONOS-Web-Design-System/loreley/commit/7e2eb50ef4fd48ca328e6f9756ed571db2a0a87e))
* **ionos:** phone safe areas only as deep as the logo and texts need ([9aa2edb](https://github.com/IONOS-Web-Design-System/loreley/commit/9aa2edb71085563b8f75ddcc9f66af2f4b11b3a2))
* **ionos:** R19b — the skeleton reply's bars stream at constant speed; no bar pops in at half its width ([92e67ec](https://github.com/IONOS-Web-Design-System/loreley/commit/92e67ecbac8d2c6ab4ef56dc20fc513265101368))
* **ionos:** R19c — the chat bubble aligns itself: the reply on the right, the visitor's message on the left ([3120e4e](https://github.com/IONOS-Web-Design-System/loreley/commit/3120e4eedbd3c9e3ac1a0b7afceb1472f9a241a5))
* **ionos:** R21b — device={true} keeps the pre-R21 layout exactly; a cut phone keeps its chat's newest messages in view ([8ee3412](https://github.com/IONOS-Web-Design-System/loreley/commit/8ee341221df32bf2888211c36359e1398c7a61e4))
* **ionos:** R21f — a low-fidelity screen keeps a least template width (phone 240, iPad 180) ([3e9b5d8](https://github.com/IONOS-Web-Design-System/loreley/commit/3e9b5d8dec28c18cd6fb58cc0c5ccdf78b033b87))
* **ionos:** R32 — the AI chat bubble's transition is continuous in the PNG and the delivered SVG ([dfb564d](https://github.com/IONOS-Web-Design-System/loreley/commit/dfb564da6ba830221f9d6f95f962d23c1945be42))
* **ionos:** restore the two required anti-patterns (hand-drawn pieces, heading/body in the asset) ([c29f337](https://github.com/IONOS-Web-Design-System/loreley/commit/c29f3378142882efe97db95fcc589111496ac5e7))
* **ionos:** site layouts - hero bleeds and fills, booking calendar digits and spread columns, scrim ([3a60750](https://github.com/IONOS-Web-Design-System/loreley/commit/3a60750427ef69c6857826a32cb1735fb4eef339))
* **ionos:** SubContentCard children span the card's inner width ([4cc6629](https://github.com/IONOS-Web-Design-System/loreley/commit/4cc66292004909bb8eed0f1bd08d3cd1f7857a8d))
* **ionos:** T12 fix round 1 — the tall phone 360 high and centred, the phone card filled by its block ([6db3880](https://github.com/IONOS-Web-Design-System/loreley/commit/6db3880194b566c16a2864cc398fc041ed40ecbf))
* **ionos:** T12 fix wave — window inset under MomentLayout, DeviceApp number forms, slotted rule examples and label caps ([4056073](https://github.com/IONOS-Web-Design-System/loreley/commit/405607357bdb761014a6f722afd06bfea2516b3a))
* **ionos:** the AI card's glow breathes only while it shows its own thinking lines ([bcf1fab](https://github.com/IONOS-Web-Design-System/loreley/commit/bcf1fab5d05c66d3a800800acf57e99dbd201f87))
* **ionos:** the AI card's title line is Figma's 23 px, so the card is 135 tall ([74b929b](https://github.com/IONOS-Web-Design-System/loreley/commit/74b929bb4c08af8e0c23d4417d0f26b754e04f3d))
* **ionos:** the context card clears the badge and the glow; an icon row is always `row`, its glyph plain ([6cbca18](https://github.com/IONOS-Web-Design-System/loreley/commit/6cbca18dfda07667f58492a80557a843d59b12c4))
* **ionos:** the KI-Badge casts no shadow ([298d71a](https://github.com/IONOS-Web-Design-System/loreley/commit/298d71ac3f3320f9c9af0c87cacbe3a5873bf30b))
* **ionos:** the prompt pill sits on the approved pill's centre line; README lists InlineAiThinking compact ([19b7c9f](https://github.com/IONOS-Web-Design-System/loreley/commit/19b7c9fceac793abea56b5397d2dea648f6a3a0d))
* **jira-sync:** a Jira that can't be reached says what to fix ([a5cb90c](https://github.com/IONOS-Web-Design-System/loreley/commit/a5cb90ca45407c51d2b62a41ed25be8e7837a9a8))
* **jira-sync:** a slow Jira never stalls a session; failed Resolves are kept; only this ticket moves ([c4ce407](https://github.com/IONOS-Web-Design-System/loreley/commit/c4ce407597ada54c863c22a89ab92c9e751dc7d7))
* **jira-sync:** loreley-agen's hooks inline in its marketplace entry, so they load ([b8e1f4c](https://github.com/IONOS-Web-Design-System/loreley/commit/b8e1f4c9385bfd2f430cf01bd4a1473ccb03d9b5))
* **jira-sync:** resolve with "Done/Fixed" when Jira names its done resolution that way ([0d66ce3](https://github.com/IONOS-Web-Design-System/loreley/commit/0d66ce3238a7fcf6caa6a89ca3b24426085b6419))
* **jira-sync:** the hook checks never hand a hook the runner's Jira ([444039b](https://github.com/IONOS-Web-Design-System/loreley/commit/444039b7706749eae6acd09d8f08ea5d970a90ca))
* **moderator-skill:** enrichment and parsing no longer restate the movement sentences, siblings or words ([097fab6](https://github.com/IONOS-Web-Design-System/loreley/commit/097fab6f88dfb84192d4042f70b63e28198f1205))
* **moderator-skill:** human-interactive's AI-window prompt example is a slot, not "Frau Weber" ([ae7b821](https://github.com/IONOS-Web-Design-System/loreley/commit/ae7b821fca175374063553935c397558ecb9ee04))
* **movements:** a converging item on a wide or slim canvas is at least 160 px wide, so its word never runs past its card ([8e9fcf1](https://github.com/IONOS-Web-Design-System/loreley/commit/8e9fcf130d04fa3fee8511e41210373c2bc75de7))
* **movements:** a set-up with a typed input takes no result card; its value ≤ ~28 characters fits the field; one home per set-up fact ([95aea9b](https://github.com/IONOS-Web-Design-System/loreley/commit/95aea9bda440180cfc869dad05978eb11523d12d))
* **movements:** gather on wide and slim canvases centres what rests; its items start around the card, below the lowest its head row reaches ([5ad4de8](https://github.com/IONOS-Web-Design-System/loreley/commit/5ad4de87b9d721ca5ad239cd05c310f397138eba))
* **persona:** look-alike showrooms opt out of a second persona; gate flags duplicates and never faults a viewpoint ([357d645](https://github.com/IONOS-Web-Design-System/loreley/commit/357d6456c037c6ca2aa11128582133b5be5e637d))
* **persona:** one persona per image — never two personas in one frame ([834bbee](https://github.com/IONOS-Web-Design-System/loreley/commit/834bbee77b3b720aa8e2b9f9619c3268c0ef6dd5))
* **persona:** scope the once-only rule to the sheet's person, allow restating identity text, drop stale strato list ([49f98a2](https://github.com/IONOS-Web-Design-System/loreley/commit/49f98a20069d9f7f3b01a32d6f5ab9aa354420ac))
* **prompt-window:** IONOS prompt-full takes the new design's type scale (15/20 at 440) ([1a3c204](https://github.com/IONOS-Web-Design-System/loreley/commit/1a3c204756963a8bb6fa58f236af10e32172336b))
* **rules:** a mobile scenario on a tall canvas uses the phone mockup when one is listed, else a phone-shaped frame ([2bdbda8](https://github.com/IONOS-Web-Design-System/loreley/commit/2bdbda882d62654b59c5590b077975e1255f1695))
* **rules:** an IONOS device mockup matches the device the copy names and is always cut by the canvas edge ([b93e7e8](https://github.com/IONOS-Web-Design-System/loreley/commit/b93e7e8c65b4db5c92228236440a9bf5bcc58316))
* **rules:** illustration images: a catalog source is an offered [photo] only; a [website] stays in assets (R65, Task 8b fix round 1) ([95cdb3a](https://github.com/IONOS-Web-Design-System/loreley/commit/95cdb3ace7b692658df8f5eaabee7f6fc147f420))
* **rules:** illustration images: a hand or any part of a person counts as people (R69, Task 9c fix round 1) ([5050301](https://github.com/IONOS-Web-Design-System/loreley/commit/50503010f0cd0980eb44612eb59bf6038d3e5bdf))
* **rules:** illustration images: the codegen rule's small canvas puts the one image in the focused AiThinkingCard's children (final review Minor 3) ([a9f63a9](https://github.com/IONOS-Web-Design-System/loreley/commit/a9f63a949fd529f0339f198aa9acc5a8973dd61d))
* **rules:** illustration images: the planner states "people": true | false per photo (R69, Task 9c) ([99f2fde](https://github.com/IONOS-Web-Design-System/loreley/commit/99f2fdef5c8c7426a6078addfe722e0dc4512db6))
* **rules:** IONOS motion rule names the template-owned thinking shimmer ([ef3e815](https://github.com/IONOS-Web-Design-System/loreley/commit/ef3e815af25b1536f381f0c8b2b4168a4daad011))
* **rules:** IONOS pieces rule - the status pill floats, a finished deliverable is a result card ([889187e](https://github.com/IONOS-Web-Design-System/loreley/commit/889187ea9559a022ee02160dcfce42047f25de2f))
* **rules:** IONOS small canvas top to bottom; context tone by prominence; certificate hub ([04cc173](https://github.com/IONOS-Web-Design-System/loreley/commit/04cc173f0642cf905231f4ff71d2689abc5e205e))
* **rules:** IONOS small format - moment in app's window is cut by the edge on purpose, its bar stays 8% in ([3f1fc1a](https://github.com/IONOS-Web-Design-System/loreley/commit/3f1fc1a70669c7fa4f0136c65684c4e85765c464))
* **rules:** IONOS small motion names the ai-badge file only when listed; the ai-tile enters; the press ring is section 2's ([3ed235d](https://github.com/IONOS-Web-Design-System/loreley/commit/3ed235da8058677b341340d159df816afd8d129b))
* **rules:** IONOS small-format bans a PromptWindow (its gradient send would be a second AI marker) ([203c72b](https://github.com/IONOS-Web-Design-System/loreley/commit/203c72bebb908118f58bc9c0af61c193f627bcf2))
* **rules:** IONOS small-format motion review round 1 — the key-moment ai-badge lands at the moment, cursor travel ends at T.press ([33238ef](https://github.com/IONOS-Web-Design-System/loreley/commit/33238ef9f7ab0095a4ec7b58da89c5e73d2c40f2))
* **rules:** IONOS small-format review round 1 — context left edge, unclipped ×1.3 pieces, AI result keeps process ([56bdac5](https://github.com/IONOS-Web-Design-System/loreley/commit/56bdac535e5884d9f4f0163e7d3c4e8022db5253))
* **rules:** no IONOS row in the shared wireframe SKILL.md; the small-format guard allows the two IONOS same-path replacements ([1f635fd](https://github.com/IONOS-Web-Design-System/loreley/commit/1f635fd9469d3d0a73c92ffea61fdb1c25a3eb04))
* **rules:** R15 — the mockup box keeps the PNG's aspect; a plain list is a phone; the IONOS pointer names the slot and layer; shorter shared device text ([9f3798c](https://github.com/IONOS-Web-Design-System/loreley/commit/9f3798ce7e9030627fea7c30c1ba53b91e14c4c7))
* **rules:** R15 addendum (R14 e2e) — device first then iPad orientation; one scale factor; AppWindow device needs no wrapper; ResultCard is the outcome summary ([7a82b86](https://github.com/IONOS-Web-Design-System/loreley/commit/7a82b8606d26a02bf42df473cc4db424328e4e98))
* **rules:** R18 T1/T2 — an iPad is landscape by default; a listed mockup is used as listed ([cc642e8](https://github.com/IONOS-Web-Design-System/loreley/commit/cc642e8c58281713dfd853586cfb09c7eb66f1e3))
* **rules:** R18 T3/T4 — in the IONOS small examples 'result card' names only the ResultCard; one board 765:6226 example ([338dda9](https://github.com/IONOS-Web-Design-System/loreley/commit/338dda92b755ef7b66daba2d54af9efb33c39daf))
* **rules:** R21f — a low-fidelity device app is drawn at template scale, not the device's points ([409d62f](https://github.com/IONOS-Web-Design-System/loreley/commit/409d62f9b95ef4769d8b6620b7c5982868d710fb))
* **rules:** R22 — IONOS small-format scoped to drawn moments; a result card's title and subtitle are the body's outcome phrase ([d174eaf](https://github.com/IONOS-Web-Design-System/loreley/commit/d174eafb55a718a8e5ca33ec6ed9685fd1d760df))
* **rules:** R23 — the IONOS AI-animation templates reach IONOS small composites again, as in production ([1c6950c](https://github.com/IONOS-Web-Design-System/loreley/commit/1c6950c001b12e6fe2d3a4302d321dd9486ce881))
* **rules:** R24 — the AI chat bubble is a chat's only thinking and reply; DeviceApp draws a listed mockup; a tablet app is moment in app ([46892d8](https://github.com/IONOS-Web-Design-System/loreley/commit/46892d84f07f041c4c4227f3415368d2094aae71))
* **rules:** R26 — a finished outcome is a key moment with its result card; the canvas bottom for DeviceApp; a separate thinking card ([d84f841](https://github.com/IONOS-Web-Design-System/loreley/commit/d84f841a9a2fc509b794bbed9d0b5067594ea2db))
* **rules:** R27 — a listed device's app takes layout "chat", "list" or "dashboard" (stats first, the chart last) ([0fd267a](https://github.com/IONOS-Web-Design-System/loreley/commit/0fd267abe1d40df038c65bbe194c7518ea37dd13))
* **rules:** R29 — a stated outcome always gets its separate result card, also beside a shown deliverable and in a named app ([e307bf9](https://github.com/IONOS-Web-Design-System/loreley/commit/e307bf9991db0d886d0d4ba8e59e28e7746705f7))
* **rules:** R31 — in floating pieces a result card lands below the last pill, offset left ([f78bf52](https://github.com/IONOS-Web-Design-System/loreley/commit/f78bf5274dbde284daa4681ee9df6afd2d9b1f51))
* **rules:** the cursor is placed at its listed size; restore the morph examples and motion sentences Task 12 trimmed ([fbbc0d4](https://github.com/IONOS-Web-Design-System/loreley/commit/fbbc0d4f48d810d23ec0fa832b99bf6e8b436c05))
* **rules:** the fallback skeleton carries the IONOS hug in code and labels STRATO's numbers ([18e62be](https://github.com/IONOS-Web-Design-System/loreley/commit/18e62be3109f543963ca286b357f7883cc7abd58))
* **rules:** the fallback skeleton's prompt-full type is 15/20 at 440; the import example drops sendGlyph; IONOS ignores leadingIcon ([9836271](https://github.com/IONOS-Web-Design-System/loreley/commit/9836271154a21b176ddcb57c63f3ff8be442765c))
* **rules:** the IONOS pieces rule reaches only drawn IONOS moments; small-format.md no longer points the planner at it ([38611f4](https://github.com/IONOS-Web-Design-System/loreley/commit/38611f4826354ac06614422388f14c949e787148))
* **rules:** the IONOS pieces rule's heading no longer repeats agent-svc's '# IONOS illustration pieces' block heading ([2f09605](https://github.com/IONOS-Web-Design-System/loreley/commit/2f096055aac6e8a73ea1bb83d2b6078d2df58631))
* **rules:** the light context card's example no longer collides with board 765:5806 ([2ea878c](https://github.com/IONOS-Web-Design-System/loreley/commit/2ea878cbd6dea6d1ff74a0b9da5372a89987939c))
* **showroom:** drop unstated skin from domain-guard persona identities ([d3e9eda](https://github.com/IONOS-Web-Design-System/loreley/commit/d3e9edaa826a4db3eb0b435220ee537fa0857efc))
* **skills:** drawn fields use real input tokens; placeholder bars follow colorScheme ([22030e8](https://github.com/IONOS-Web-Design-System/loreley/commit/22030e836acb986d4d626ef0c49ff3f1b0a9f261))
* **skills:** guard defects in shared rules (font name, AI accent hex, motion-scoped pointer) ([7cdc58f](https://github.com/IONOS-Web-Design-System/loreley/commit/7cdc58ff65f94af61f84316f0185323547ac83b2))
* **skills:** high fidelity draws contract-named overlays; formatted values via texts; &lt;= 512px wording ([43a94a8](https://github.com/IONOS-Web-Design-System/loreley/commit/43a94a8103f9c7a133cc58967510ac9f8de7081d))
* **skills:** imagine and iter-skill find their files from their own folder ([4cd1280](https://github.com/IONOS-Web-Design-System/loreley/commit/4cd1280a88baa5e401ab935d6d709e9598c2b395))
* **skills:** small canvases stop reading the frame rules; every hybrid photo is the central object ([df3ed89](https://github.com/IONOS-Web-Design-System/loreley/commit/df3ed894366cf377f987be9fe928f74f4f867cca))
* **skills:** the Root contract drops its repeated passages; agent-svc fills its {brand} ([9eb9cbc](https://github.com/IONOS-Web-Design-System/loreley/commit/9eb9cbcf21e67b9ef004854d78a69440d8c2b0ff))
* **skills:** the Root contract's DEFAULT_PROPS brand is a valid literal, brand: 'ionos' ([9353011](https://github.com/IONOS-Web-Design-System/loreley/commit/9353011c4b985e7bef0c1b2fbf9bf20a5fc79051))
* **skills:** the Root/VariantProps contract reaches every brand ([5bdeb04](https://github.com/IONOS-Web-Design-System/loreley/commit/5bdeb04e0d0ea4d0a960ee4123fea3e66683a5ff))
* **skills:** use the defined term for the AI selection colour; repoint connector-line ([49a4c15](https://github.com/IONOS-Web-Design-System/loreley/commit/49a4c15ee25a5366845646c3eb17f4bd0d505391))
* **skills:** wording fixes for fidelity directions (placeholder bars scope, form labels, cross-skill pointers) ([1f23432](https://github.com/IONOS-Web-Design-System/loreley/commit/1f234321df4a14b1a9a143be557795324eb37744))
* **small-format:** a brand product icon is resolved in the product tier of the icon index ([b06dcf3](https://github.com/IONOS-Web-Design-System/loreley/commit/b06dcf39992614f618caca15866fa51dd7a12d61))
* **small-format:** decide by context — product feature → cropped frame with feature storytelling, otherwise icon-story ([6c0d66e](https://github.com/IONOS-Web-Design-System/loreley/commit/6c0d66e7957494671bf919f3f0e2e430b7c1acb9))
* **stage:** a non-AI badge never shows the AI sparkle; badge glyphs are white ([b808c45](https://github.com/IONOS-Web-Design-System/loreley/commit/b808c45f612ed434c264af3bdda1650d3d77a96b))
* **stage:** entrances on the shared curve, 6 px drift cap, the card grows in place ([ae52446](https://github.com/IONOS-Web-Design-System/loreley/commit/ae52446bf6d52a872796e01f1771dfa70d1dbaf4))
* **stage:** quote the data-URI mask url; pin every mask property ([afffe0c](https://github.com/IONOS-Web-Design-System/loreley/commit/afffe0c9a14b9e2f6434f9ebfc8825c95af802ef))
* **stage:** StageTile size is px, clamped; the glass card clips its content ([7958224](https://github.com/IONOS-Web-Design-System/loreley/commit/79582248cef07908733c366fce1084094fafdc4c))
* **stage:** the card hugs its content and centres in its slot; StageText defaults to the Figma headline ([9c9b36e](https://github.com/IONOS-Web-Design-System/loreley/commit/9c9b36ee8671eb89c1db701601d83da34e2abbd9))
* **stage:** the card's text is Poppins with the window's halo; its glass saturates ([676e2e3](https://github.com/IONOS-Web-Design-System/loreley/commit/676e2e3feda4933e26cb8ebd6f6260361b1c0e71))
* **strato-stage:** bound the prompt-window walk, reject bad slots, resolve escaping imports (R37) ([1d13b24](https://github.com/IONOS-Web-Design-System/loreley/commit/1d13b24cdd09a4fc9baf80a65e83a117755c075f))
* **strato-stage:** clamp the visible interface, not its glow pad ([42ef7c5](https://github.com/IONOS-Web-Design-System/loreley/commit/42ef7c599ea789f7f9f7e36245aeecb2711ddaa3))
* **strato-stage:** clip the interface to its leg canvas ([ac96a21](https://github.com/IONOS-Web-Design-System/loreley/commit/ac96a212b34dd95cd5f21b8bd180c38a7a9d0768))
* **strato-stage:** escape Tailwind preflight; one stable interface tree with still/animated phases ([c032d7d](https://github.com/IONOS-Web-Design-System/loreley/commit/c032d7d4ebf7c70a29ede75aae392ad18d0c7cba))
* **strato-stage:** keep the interface above the bottom margin and at chest height ([7bae9b6](https://github.com/IONOS-Web-Design-System/loreley/commit/7bae9b6ceb1350bb8a7975a2a05f541198b10c34))
* **strato-stage:** the face-safe push is continuous ([4830ebc](https://github.com/IONOS-Web-Design-System/loreley/commit/4830ebcf3f58df59c1efbe793f37d8223abe117a))
* **strato:** logo rule for the unpadded UDS 0.43 brandmarks ([ead9c72](https://github.com/IONOS-Web-Design-System/loreley/commit/ead9c72d732ff7f5a2d236ecd8fe7b2f4f232785))
* **strato:** name the wordmark/cube SVGs, bump templates to UDS icon 0.43 ([31c1cc4](https://github.com/IONOS-Web-Design-System/loreley/commit/31c1cc41c4994950581e94e39c7f7ae220679d0b))
* Task 7 fix round 1: stored ShellPage output kept, one small-canvas sentence, the photo slots only in the image rule (R56–R59) ([406695e](https://github.com/IONOS-Web-Design-System/loreley/commit/406695e5032daa973e376c58b320d79b817ecde5))
* **templates,wireframe:** Task 6d fix round 1: the Editor in the shell, CompactFrame for named layouts, the corner prop ([a09dcec](https://github.com/IONOS-Web-Design-System/loreley/commit/a09dceceafbd3c43a6464e509378410bf5e3c754))
* **templates:** a Console frame no longer depends on render history; the fit primitives for whole words (Task 6g) ([bcf1a79](https://github.com/IONOS-Web-Design-System/loreley/commit/bcf1a7906f3905dd4bd2c5d32b3a331d91502a72))
* **templates:** a photo card on a canvas under 600 px high takes a short media block (Task 7b, fix 1) ([b2cd5dd](https://github.com/IONOS-Web-Design-System/loreley/commit/b2cd5ddf8756bcbc9e1f96d719bd70a6af2d44b6))
* **templates:** an app-frame text at its budget never draws "…" (Task 6l, R50) ([05db36c](https://github.com/IONOS-Web-Design-System/loreley/commit/05db36c8a157785735a269379b4dd2814be1d0f1))
* **templates:** app frames fit every contract-legal count; the site page takes the brief's words (Task 6c fix round 1) ([63d7e05](https://github.com/IONOS-Web-Design-System/loreley/commit/63d7e056be1efb45716bbf74106d9dc386de6f73))
* **templates:** filled layouts keep their words out from under the highlight; MasterDetail's activity time moves under its text (Task 6g) ([f959846](https://github.com/IONOS-Web-Design-System/loreley/commit/f959846cc021f26700972eb2c1726b65130efc65))
* **templates:** IONOS AI text lines show the full sheet gradient by default; shimmer only moves the position ([668a892](https://github.com/IONOS-Web-Design-System/loreley/commit/668a892b3dc958aa32b8806f3e50b34b0c56715a))
* **templates:** IONOS labels keep descenders under overflow clipping ([9b399ff](https://github.com/IONOS-Web-Design-System/loreley/commit/9b399ff58490b830d20d4c5f410fceb8bbd50556))
* **templates:** IONOS pieces keep long copy and narrow widths inside the piece ([a785f34](https://github.com/IONOS-Web-Design-System/loreley/commit/a785f3426833235f48fc92f2bfd0ca2f7811ba68))
* **templates:** IONOS text-line third bar is a fixed 130px; skeleton bar takes height 8 or 12 ([55d25fd](https://github.com/IONOS-Web-Design-System/loreley/commit/55d25fd011f7ad39d812e7b8429c66bfae7399e3))
* **templates:** place focus override re-anchors the default result, clamps to the board, drops the ghost context box; pins the tall slot floor ([3c60a84](https://github.com/IONOS-Web-Design-System/loreley/commit/3c60a84613d8beb025b80fe7ac6c6b92068fd0df))
* **templates:** Task 6g fix round 1: the pill clears the mobile CTA; fill measured as shipped; site budgets in the composition; CI loads the UI faces ([fe35d1c](https://github.com/IONOS-Web-Design-System/loreley/commit/fe35d1c7fff4d3517947523edf9594962bdc06dd))
* **templates:** Task 6j fix round 1: the composer gives way only to a result or when nothing fits; budget chats at M (R48) ([3ed89d9](https://github.com/IONOS-Web-Design-System/loreley/commit/3ed89d93d531b76c60884da2647609d58bba6d32))
* **templates:** Task 7b fix round 1: the Editor keeps its words out of the card's zone, its shell budgets, whole tiles (R70–R72) ([55e99f4](https://github.com/IONOS-Web-Design-System/loreley/commit/55e99f4e10828096be9366a2af1e69b8a70949e0))
* **templates:** the Conversation shows its messages: sized by their lines, the result in the composer's place when needed (Task 6j) ([bee1f3a](https://github.com/IONOS-Web-Design-System/loreley/commit/bee1f3a81b1620e116752e959a7b4fee05737d43))
* **templates:** the Editor's service tiles wrap a label their room cannot hold (Task 7b, fix 2) ([6f1532b](https://github.com/IONOS-Web-Design-System/loreley/commit/6f1532b684e5c907157b4dfa2ab728d47a176798))
* **templates:** the layout tests' Chromium lays text out as prod's does (Task 6l) ([26dd328](https://github.com/IONOS-Web-Design-System/loreley/commit/26dd3288b09957230920359e1298b1a89d3f17bc))
* **uds-asset-moderator:** illustration brief follows the FIDELITY budget, no exhaustive component/data lists ([cc3adc6](https://github.com/IONOS-Web-Design-System/loreley/commit/cc3adc692beff3efeb8ee60292bc89ef6a785369))
* **uds-design-system:** shadow rules match how UDS builds shadows ([2d83770](https://github.com/IONOS-Web-Design-System/loreley/commit/2d837707eb7f532669f276460e3edddd9b5c9cf9))
* **uds-image:** an object keyed in BOTH tables fires about twice as often ([41b14f4](https://github.com/IONOS-Web-Design-System/loreley/commit/41b14f44ac4a7a11b199a7f87ff79409870d8881))
* **uds-image:** correct workspace catalog header claim, fixture rule, dead-id scope ([5a7d56d](https://github.com/IONOS-Web-Design-System/loreley/commit/5a7d56d95e85ecfc8286176e4dc8f94bc32e5f24))
* **uds-image:** delete the lighting-example conflict from the IONOS brand rule ([321e8a6](https://github.com/IONOS-Web-Design-System/loreley/commit/321e8a64c99688bd2e849f0c986eb07d79b4185e))
* **uds-image:** drop input-hardware wording, merge lighting/treatment precedence into one hierarchy ([f1f0f46](https://github.com/IONOS-Web-Design-System/loreley/commit/f1f0f4603ce9e03f75787ac57519de1777ce2c59))
* **uds-image:** extract the image-type detection rubric into its own rule ([95491fc](https://github.com/IONOS-Web-Design-System/loreley/commit/95491fcf405b1d894075c6bf8fb3900a7da0f43d))
* **uds-image:** give IONOS a negative baseline, and stop restating the scenario table ([5ca71f5](https://github.com/IONOS-Web-Design-System/loreley/commit/5ca71f5a83ee03d6b66b717b515b54ed6e0b069b))
* **uds-image:** keep every home-office day cell resolvable for the sealed room ([41383dd](https://github.com/IONOS-Web-Design-System/loreley/commit/41383dd6d4261ec1880cdc44728cf98651bbead5))
* **uds-image:** remove the last copy-ready sentence templates and prop lists ([545d42f](https://github.com/IONOS-Web-Design-System/loreley/commit/545d42f7d8ef880b7efa736f80aa1da19af53f30))
* **uds-image:** retire the skylight entries no authored room can supply ([f9c0dba](https://github.com/IONOS-Web-Design-System/loreley/commit/f9c0dba95fb70f6d9bf3cd2a3542d20b7f3c6be0))
* **uds-image:** state the no-match prop rule positively, and record that it does not bind ([5f82f27](https://github.com/IONOS-Web-Design-System/loreley/commit/5f82f277ca19e935506e4dc89b01a3f89ce2f35d))
* **uds-image:** the brand grade bias is stated INSIDE its no-injected-line condition ([1e3e0a1](https://github.com/IONOS-Web-Design-System/loreley/commit/1e3e0a1a34d1ec1b0c0850b0c01b804bcf971724))
* **uds-image:** the condition reference PROHIBITS the appearance it owns ([a22726c](https://github.com/IONOS-Web-Design-System/loreley/commit/a22726c431c7b7a60a7165c0a242fdbbf3509cd2))
* **uds-image:** the desk-nook room emitted a hand prop on every run ([df84ffc](https://github.com/IONOS-Web-Design-System/loreley/commit/df84ffc4c22c3759fd7e74ec1c9f9fc05076404e))
* **uds-image:** the ionos grade mandate the de-banning pass missed ([91f3968](https://github.com/IONOS-Web-Design-System/loreley/commit/91f3968e58d53e78f50d50335b9236214097a53a))
* **uds-image:** the negative baselines still vetoed the light the line now owns ([4869127](https://github.com/IONOS-Web-Design-System/loreley/commit/486912738bc7016f49f99a302e22060039b6d27e))
* **uds-interface:** move client-app demo layer out of interface-anatomy; drop cross-skill rule-file pointers from uds-ui-core ([999bc96](https://github.com/IONOS-Web-Design-System/loreley/commit/999bc96d5513c917298160b5a05214d9b0fc2cd8))
* **uds-setup:** troubleshooting points at the core package's spacing table ([00ec4d9](https://github.com/IONOS-Web-Design-System/loreley/commit/00ec4d975ac48e56ca436107e1d661c6b425cb5a))
* **uds-showroom:** aliases for the German / renamed product names consumers send ([5818588](https://github.com/IONOS-Web-Design-System/loreley/commit/58185887a0c5a34853b86aff0c30e2a0078051b0))
* **uds-style-guide:** the IONOS and STRATO visual language lives in references/ — no pipeline prompt carries it ([79b785b](https://github.com/IONOS-Web-Design-System/loreley/commit/79b785be06c29cd30346776d2c4856074b27da43))
* **uds-wireframe:** AI prompts are KitPromptBar (UDS DomainSearchBar), not KitSearchInput ai ([4997389](https://github.com/IONOS-Web-Design-System/loreley/commit/49973897572bc120febe4b54ffb9ea712df016fe))
* **uds-wireframe:** PromptWindow is a floating AI window only; prompts inside an interface are KitInput + AI button ([0625269](https://github.com/IONOS-Web-Design-System/loreley/commit/06252690da98dac71b54016ffe37fb658956c907))
* **uds-wireframe:** remotion-template props table matches the schema (texts, transparent optional); Root.tsx is written, not pre-wired ([2c64db9](https://github.com/IONOS-Web-Design-System/loreley/commit/2c64db9a2c80d00e87777432f9e4336237b83c80))
* **uds-wireframe:** shorter density paragraph (net prompt size &lt;= 0) ([a2e7890](https://github.com/IONOS-Web-Design-System/loreley/commit/a2e78905a442e5f0be465e3b268999b79aff04ff))
* **uds-wireframe:** shorter floating-card contents line (bundle size ceiling) ([a0b8f31](https://github.com/IONOS-Web-Design-System/loreley/commit/a0b8f314665ce1d8d398d367cad7455661e1d233))
* **uds-wireframe:** tighten PromptWindow / density wording (net prompt size &lt;= 0); no brand literal in shared floating-card ([9721cb7](https://github.com/IONOS-Web-Design-System/loreley/commit/9721cb766a72538ee647fecf872fc7616e516f3e))
* **uds-wireframe:** tighten the KitPromptBar wording (net prompt size &lt;= 0) ([ac7367e](https://github.com/IONOS-Web-Design-System/loreley/commit/ac7367e4de67cd447f7adeab123fb1c0b8de8119))
* **ui-core,asset-moderator:** scope the small-canvas embed paragraph; drop the image-card alternative ([a4b4220](https://github.com/IONOS-Web-Design-System/loreley/commit/a4b42205101a2bf9c6adfb58f6353e4655736220))
* **ui-core:** ContainerShell rail contents scale with the rail (board proportions) ([387c224](https://github.com/IONOS-Web-Design-System/loreley/commit/387c2244a7bb25ecbf9c25e6e204f85dd1bb410c))
* **ui-core:** ContainerShell rail glyphs in the board's muted tone; top bar fits its buttons ([cae668e](https://github.com/IONOS-Web-Design-System/loreley/commit/cae668e5dd194b79392453c7cac88f73bb1218a0))
* **ui-core:** ShellSite places a customer site in the shell; more rail icons ([982f568](https://github.com/IONOS-Web-Design-System/loreley/commit/982f5684249cedb64df1e45ef69d474c4199fc9d))
* **wireframe:** a photo hybrid's AI result is the shipped AiSuggestion, never a panel of kit parts (Task 6j) ([6ee6e19](https://github.com/IONOS-Web-Design-System/loreley/commit/6ee6e1931ee9967bafd0dc07aa5820e1a02ac196))
* **wireframe:** each AI highlight card states how its KI badge is passed (Task 6d, R37) ([9bd50a0](https://github.com/IONOS-Web-Design-System/loreley/commit/9bd50a04768f630c3cde978522ad8b99f4678578))
* **wireframe:** every movement table has a row for every id; IONOS small motion's movement sentences are `omit: hybrid` ([36d6fc5](https://github.com/IONOS-Web-Design-System/loreley/commit/36d6fc51fc8a360c09d525f048435f132a5d6679))
* **wireframe:** frame-choice examples anchor the highlight to the frame and size it per canvas shape; ShellSite import; template precedence ([16bf693](https://github.com/IONOS-Web-Design-System/loreley/commit/16bf693b299bad1327d3e55f7519fefdd617b541))
* **wireframe:** frame-choice.md scopes plain renders only; a photo hybrid keeps floating cards over its photo ([dcb9719](https://github.com/IONOS-Web-Design-System/loreley/commit/dcb97199a5497ed383bb5085ab19c4d4c147b64e))
* **wireframe:** IONOS large movements fix round 1 — a claim plays its movement, the AI board types only the brief's words, pieces take their box ([8217e12](https://github.com/IONOS-Web-Design-System/loreley/commit/8217e12cf1b9b0dbb00a9a5ce05d0789a1206c8a))
* **wireframe:** IONOS small movements fix round 1 — connect in a key moment, a hybrid keeps its board beats, write's AI branch, no literal sample words ([c3900e7](https://github.com/IONOS-Web-Design-System/loreley/commit/c3900e7db6dfe7635b3955cf9eef4053fd390413))
* **wireframe:** large-hybrid.md states each embed-style family's frame in its own paragraph (R31) ([05bb5c3](https://github.com/IONOS-Web-Design-System/loreley/commit/05bb5c38b2c8c0e9c9dd69f9430f605679762bec))
* **wireframe:** motion rule only where a highlight moment is drawn; the planner names the cursor; two frame rules leave small canvases ([3d66efa](https://github.com/IONOS-Web-Design-System/loreley/commit/3d66efa48523cb84a9577f2f6a44294efa11bc03))
* **wireframe:** movements fix round 1 — a movement's rows are allowed, find has no cursor, the movement's technique wins, words are not labels ([0c7f69d](https://github.com/IONOS-Web-Design-System/loreley/commit/0c7f69da81ed26feeca636e850fa7e44a8423b76))
* **wireframe:** movements rule keeps its own limits — two converging items, labels from `labels:`, no quoted done word ([91dee84](https://github.com/IONOS-Web-Design-System/loreley/commit/91dee842669f8a5fab1f6bdc997641c0086864c5))
* **wireframe:** shorten the motion pointer in demonstration-frame ([fa8b1f6](https://github.com/IONOS-Web-Design-System/loreley/commit/fa8b1f603d7ea4a02f25f37a01a355e84dbfc0b1))
* **wireframe:** small canvas follows the render's canvas for brands without one; SKILL.md small-canvas exception ([dd4e40d](https://github.com/IONOS-Web-Design-System/loreley/commit/dd4e40d044c58fd61cc464aab067f18eec4af101))
* **wireframe:** Task 6h fix round 1: the photo is the canvas on background-full only; the hybrid's PromptWindow is a root child ([7ad797c](https://github.com/IONOS-Web-Design-System/loreley/commit/7ad797c7a7a9e704b9694a98065f43c197c0176e))
* **wireframe:** the IONOS large rules carry what the Task 6e run asked for (Task 6h) ([b5fc137](https://github.com/IONOS-Web-Design-System/loreley/commit/b5fc13764ac5b2fd634ff98fe88168ddbc69ca44))


### Documentation

* **image:** drop the three pointers to the no-longer-inlined storytelling rule ([6a68205](https://github.com/IONOS-Web-Design-System/loreley/commit/6a68205c13cfbc15deac9ed05d4c4845dd46c2e0))
* **image:** record the improvement backlog ([a11bae7](https://github.com/IONOS-Web-Design-System/loreley/commit/a11bae7ef769dae612aeaf5cbef1a9f11210474c))
* **ionos:** R32 — the span drift numbers as measured on visible glyphs (median 0.2 px, up to 1.5 px; a word moved in 28 of 2010) ([8eb1975](https://github.com/IONOS-Web-Design-System/loreley/commit/8eb1975d7394c91bea61cce84058c1c4a96a81f8))
* loreley everywhere a person reads the name; pipeline files name the renamed skills ([7b75957](https://github.com/IONOS-Web-Design-System/loreley/commit/7b759574d65c9bd75263832c380f471bb2d6f964))
* record how to run the minimal-conflict guard, and that it is not in CI ([d0fe6e0](https://github.com/IONOS-Web-Design-System/loreley/commit/d0fe6e05ac95e9ffa81921c130e8c62a56305a6b))
* **rules:** IONOS KitText weight="bold" is SemiBold 600; never above 600 ([39b34d3](https://github.com/IONOS-Web-Design-System/loreley/commit/39b34d3aee389de0a5bcbc6ba248717f53e8fdb6))
* **skills:** fix two pointers the taxonomy change left wrong ([e091d0f](https://github.com/IONOS-Web-Design-System/loreley/commit/e091d0f503af1c40bc5702a774e23e27c13a0d88))
* **skills:** illustration canvases up to 2048 × 2048 ([2922880](https://github.com/IONOS-Web-Design-System/loreley/commit/2922880c753c2e53d8675bb4e9eff075fa2c5fc1))
* **skills:** uds-ui-core and uds-wireframe keep their rule tables, hidden from codegen ([6dd4c41](https://github.com/IONOS-Web-Design-System/loreley/commit/6dd4c4110249cbde5758e656f261429445879f2d))
* **stage:** legacy leg sizes are a record, not a mirror; document the pair ([ae06352](https://github.com/IONOS-Web-Design-System/loreley/commit/ae0635212977d36ad283089e7ea5de88c84de1f2))
* **strato-ai:** README describes the Subtle material ([d0d6196](https://github.com/IONOS-Web-Design-System/loreley/commit/d0d6196ef4703b61985654bf7540c83c01cc444c))
* **strato-stage:** correct the frozen-tree rationale ([d7f4de1](https://github.com/IONOS-Web-Design-System/loreley/commit/d7f4de11b5534779872420da058edd9b4861f6a7))
* **templates:** the app-frame layouts' props contracts in the IONOS README (Task 6c) ([0f23f5d](https://github.com/IONOS-Web-Design-System/loreley/commit/0f23f5d20c13f67f12114a19985c6cbbb003710b))
* **uds-components:** update the outdated guidelines ([747adc9](https://github.com/IONOS-Web-Design-System/loreley/commit/747adc988b8c37015a9d88e3856255c2d5e0b784))
* **uds-image:** mark the storytelling rule superseded so nobody re-injects it ([d845fd4](https://github.com/IONOS-Web-Design-System/loreley/commit/d845fd4fab00804fba55a305a7a41847d2d39220))


### Miscellaneous

* **check:** guards for the per-reader cut — `omit:` markers, the per-movement tables, CI ([b3cc90b](https://github.com/IONOS-Web-Design-System/loreley/commit/b3cc90b5474d1e6bc1bf56c66d970cf1fd6cd4c7))
* **check:** mirror agent-svc's `stage` scope key in ruleScope() ([77d8a3b](https://github.com/IONOS-Web-Design-System/loreley/commit/77d8a3bbb430ba96c08c284b171024f6cad6d1b7))
* **image:** delete the fused treatment files and the retired scenario type rule ([9d8644e](https://github.com/IONOS-Web-Design-System/loreley/commit/9d8644e5be097ed0ed1d5906551d54d27370b93f))
* **jira-sync:** fix stale CI comment, drop unused mergedKeys ([ad09e99](https://github.com/IONOS-Web-Design-System/loreley/commit/ad09e9944044801427b9e5062dc33d2767c4f342))
* **main:** release 2.21.0 ([0e3e058](https://github.com/IONOS-Web-Design-System/loreley/commit/0e3e058015ccdf90d504619f94effe31e459780f))
* **main:** release 2.21.0 ([f39dd5a](https://github.com/IONOS-Web-Design-System/loreley/commit/f39dd5a0df8ceaba926d6a473f8fde71d70b2cdf))
* **main:** release 2.21.1 ([0a83ac8](https://github.com/IONOS-Web-Design-System/loreley/commit/0a83ac8aa2fe5fb2bc8a4a8e115f69af0cee337c))
* **main:** release 2.21.1 ([2d67c20](https://github.com/IONOS-Web-Design-System/loreley/commit/2d67c209daa89b2b09e6b4fbe87a161c859863f1))
* **main:** release 2.22.0 ([d76283c](https://github.com/IONOS-Web-Design-System/loreley/commit/d76283cf4f2ce08d2aada0653052ffcc0a7e014f))
* **main:** release 2.22.0 ([3b65a95](https://github.com/IONOS-Web-Design-System/loreley/commit/3b65a95e06efffb99ff3de569731aea903dac38e))
* **main:** release 3.0.0 ([4682ecc](https://github.com/IONOS-Web-Design-System/loreley/commit/4682ecc68a7aa858418b13b24823c359d5690dc6))
* **main:** release 3.0.0 ([5cb0955](https://github.com/IONOS-Web-Design-System/loreley/commit/5cb09552b5dbe4670a35f18a9a834e60255dce22))
* **main:** release 3.0.1 ([0c34dd8](https://github.com/IONOS-Web-Design-System/loreley/commit/0c34dd897c2daa947a8e74f4fe4e109e4399ac31))
* **main:** release 3.0.1 ([9ad1e31](https://github.com/IONOS-Web-Design-System/loreley/commit/9ad1e311993b05a70c59aa6fad47712ccf34e060))
* **main:** release 3.1.0 ([0db636e](https://github.com/IONOS-Web-Design-System/loreley/commit/0db636e81a0948857fd6022a18643f2051056aa5))
* **main:** release 3.1.0 ([1017546](https://github.com/IONOS-Web-Design-System/loreley/commit/10175460b9b69cee27d1fb3f2c73bebcfa1ffab6))
* **main:** release 3.10.0 ([af5404e](https://github.com/IONOS-Web-Design-System/loreley/commit/af5404ea646b0da2de6bb51c7dc3c511aa210783))
* **main:** release 3.10.0 ([c759c17](https://github.com/IONOS-Web-Design-System/loreley/commit/c759c1759090d10a89a6f0a270ce7fa6f4e65a3e))
* **main:** release 3.11.0 ([40ce195](https://github.com/IONOS-Web-Design-System/loreley/commit/40ce19541d8f7e2c3af34bb30f353c29e9a7d3b4))
* **main:** release 3.11.0 ([5e52cd2](https://github.com/IONOS-Web-Design-System/loreley/commit/5e52cd2b1613946597c68458037e2ac07caf9184))
* **main:** release 3.12.0 ([3f7e0bc](https://github.com/IONOS-Web-Design-System/loreley/commit/3f7e0bc9ca99b6979e6004a7b2677a3f57e25f1e))
* **main:** release 3.12.0 ([e9c9155](https://github.com/IONOS-Web-Design-System/loreley/commit/e9c9155e3d518a4e57fffc06e0565d39b2c65f1d))
* **main:** release 3.13.0 ([15b15f5](https://github.com/IONOS-Web-Design-System/loreley/commit/15b15f58bd7fd8d053804cbfd755433e67b83fc6))
* **main:** release 3.13.0 ([94ab207](https://github.com/IONOS-Web-Design-System/loreley/commit/94ab207578cf7dee179ecda3093ea7decf5ca7b0))
* **main:** release 3.2.0 ([9f200fc](https://github.com/IONOS-Web-Design-System/loreley/commit/9f200fc2cb1ff22a6a43a93f403012355c64816a))
* **main:** release 3.2.0 ([55e79d1](https://github.com/IONOS-Web-Design-System/loreley/commit/55e79d1b4367bccf38cf86e3380ef60158dfefdb))
* **main:** release 3.3.0 ([a68ae9c](https://github.com/IONOS-Web-Design-System/loreley/commit/a68ae9c2c2070c60950058370b510837db8b5495))
* **main:** release 3.3.0 ([57ee5cf](https://github.com/IONOS-Web-Design-System/loreley/commit/57ee5cf401e99ff11d2cc9359a3905a441ed662e))
* **main:** release 3.4.0 ([32f53e9](https://github.com/IONOS-Web-Design-System/loreley/commit/32f53e9bccd1865fb7747002068f657c10db4529))
* **main:** release 3.4.0 ([d3fb1da](https://github.com/IONOS-Web-Design-System/loreley/commit/d3fb1da235a67c19340218a802185bd9624615b7))
* **main:** release 3.5.0 ([45ca37c](https://github.com/IONOS-Web-Design-System/loreley/commit/45ca37cd37ce309d2e52e898a330baf1ac72d320))
* **main:** release 3.5.0 ([62097db](https://github.com/IONOS-Web-Design-System/loreley/commit/62097db1ec895a3a3d21fb24aab53e19d0b7ee34))
* **main:** release 3.6.0 ([7013a10](https://github.com/IONOS-Web-Design-System/loreley/commit/7013a109b7e6b71e93ef3a57495da6c4dfdc26c1))
* **main:** release 3.6.0 ([237a9c2](https://github.com/IONOS-Web-Design-System/loreley/commit/237a9c293e87fb58177da8c772365383b4553bfb))
* **main:** release 3.7.0 ([df8bcc3](https://github.com/IONOS-Web-Design-System/loreley/commit/df8bcc30559112d44bc3b0f348f022423821a77a))
* **main:** release 3.7.0 ([f44a433](https://github.com/IONOS-Web-Design-System/loreley/commit/f44a4339a307a8db45a000eb105d06aa56b3d814))
* **main:** release 3.8.0 ([c2aca6a](https://github.com/IONOS-Web-Design-System/loreley/commit/c2aca6a673fcd93327ccc89b55ac23712517a293))
* **main:** release 3.8.0 ([991a435](https://github.com/IONOS-Web-Design-System/loreley/commit/991a43515d450d2e6fdbcd7ffcd84cae8ce0277a))
* **main:** release 3.9.0 ([5d41487](https://github.com/IONOS-Web-Design-System/loreley/commit/5d41487b9ed1fb361700793db8abc86d199ce1d5))
* **main:** release 3.9.0 ([7e0b22f](https://github.com/IONOS-Web-Design-System/loreley/commit/7e0b22f08f738cd03ec2a94fdfca05cc2e04d8f3))
* **main:** release 4.0.0 ([1ffd8ec](https://github.com/IONOS-Web-Design-System/loreley/commit/1ffd8ec92f227d46b09731298fd07a508d03f76e))
* **main:** release 4.0.0 ([d2969c8](https://github.com/IONOS-Web-Design-System/loreley/commit/d2969c8d3529feb3f3ad6a65bee9605e428d4e03))
* **main:** release 4.0.1 ([8798b2b](https://github.com/IONOS-Web-Design-System/loreley/commit/8798b2b1df664f78da6476efaae1ad74066cc932))
* **main:** release 4.0.1 ([074af6a](https://github.com/IONOS-Web-Design-System/loreley/commit/074af6ad4da73e61805ac417f3f737ac50368a5d))
* **main:** release 4.1.0 ([71d175d](https://github.com/IONOS-Web-Design-System/loreley/commit/71d175d35a7654cf14066dd29f0aeab90886ccfc))
* **main:** release 4.1.0 ([2b0ed20](https://github.com/IONOS-Web-Design-System/loreley/commit/2b0ed20597aac0b0c122e0c4f489cc68e6504132))
* **main:** release 4.1.1 ([0ce37a2](https://github.com/IONOS-Web-Design-System/loreley/commit/0ce37a2a474685e9a5306c366a226e0d31f13c85))
* **main:** release 4.1.1 ([8531089](https://github.com/IONOS-Web-Design-System/loreley/commit/85310892a8baf93c014018518112d8240a7b2738))
* **main:** release 4.1.2 ([0ee1ee0](https://github.com/IONOS-Web-Design-System/loreley/commit/0ee1ee0a5cfa5076269cfe8d6af44d9b74edaf16))
* **main:** release 4.1.2 ([d1733ba](https://github.com/IONOS-Web-Design-System/loreley/commit/d1733ba3911503e1a55e98a8dd5c4b3a8245a7de))
* **main:** release 4.2.0 ([f087cb9](https://github.com/IONOS-Web-Design-System/loreley/commit/f087cb91776804f3bcbc1e821b1843a2d4fb35ec))
* **main:** release 4.2.0 ([1b72421](https://github.com/IONOS-Web-Design-System/loreley/commit/1b7242129883025c31d7cb1b5c942940440e09c2))
* **main:** release 4.2.1 ([5854cb7](https://github.com/IONOS-Web-Design-System/loreley/commit/5854cb77d049c2f9f05efed5844add4dfa322228))
* **main:** release 4.2.1 ([e94e44d](https://github.com/IONOS-Web-Design-System/loreley/commit/e94e44d2df4308a7fbc170d4fc5d356319e1857a))
* **skills:** codegen sees no navigation, MCP or other-brand text; the identity principles are IONOS's ([8d33598](https://github.com/IONOS-Web-Design-System/loreley/commit/8d335980e95142daed7fceee4c9bff36325c01e4))
* the repository is loreley ([54290e8](https://github.com/IONOS-Web-Design-System/loreley/commit/54290e827c959f435c086f5831352e4ccbe53f5d))


### Code Refactoring

* **strato-stage:** two layers — character + floating interface ([de8dcfe](https://github.com/IONOS-Web-Design-System/loreley/commit/de8dcfe0a09f55d83c975221a39031dafde8bfd5))
* **templates:** IONOS glyphs render through FlatIcon; clamp press; pin the AI button angle ([94b0853](https://github.com/IONOS-Web-Design-System/loreley/commit/94b0853796507333155479b15d869cf7d134af97))
* **uds-image:** brand tone becomes a bias, not a veto over the light ([fdeb189](https://github.com/IONOS-Web-Design-System/loreley/commit/fdeb189a7dea28d196269857910a3f3cee54b47d))
* **uds-image:** props come from place x who, in one canonical table ([b4a3da0](https://github.com/IONOS-Web-Design-System/loreley/commit/b4a3da0812f1ff41293d181910cdcec3468e9833))
* **uds-image:** SKILL.md's prop sentence becomes a pointer ([6200fae](https://github.com/IONOS-Web-Design-System/loreley/commit/6200faec58919767c56147f7214644460ec78f75))
* **uds-wireframe:** density/spacing rule moves to agent-svc's non-negotiables (it was ignored here) ([027fa71](https://github.com/IONOS-Web-Design-System/loreley/commit/027fa71ae9fe3ed4c8198587a5e4990d45c87666))

## [4.2.1](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.2.0...v4.2.1) (2026-12-22)


### Bug Fixes

* **templates:** an app-frame text at its budget never draws "…" (Task 6l, R50) ([05db36c](https://github.com/IONOS-Web-Design-System/loreley/commit/05db36c8a157785735a269379b4dd2814be1d0f1))
* **templates:** the layout tests' Chromium lays text out as prod's does (Task 6l) ([26dd328](https://github.com/IONOS-Web-Design-System/loreley/commit/26dd3288b09957230920359e1298b1a89d3f17bc))

## [4.2.0](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.1.2...v4.2.0) (2026-12-21)


### Features

* **templates:** each app frame fills its window; the Console's S window and the cards' boxes are CompactFrame's; the customer's site keeps clear of its mobile view (Task 6g) ([58194b2](https://github.com/IONOS-Web-Design-System/loreley/commit/58194b28d7245b4d4a904ab38ec03835cd5eb2cc))
* **templates:** every app-frame text slot has a measured budget and shows its words whole at it (Task 6g) ([78c33ae](https://github.com/IONOS-Web-Design-System/loreley/commit/78c33aeeb78daecb9b0a991684897f242508d1f1))
* **templates:** the IONOS large app-frame layouts, highlight cards and compact window (Task 6c) ([cbd166c](https://github.com/IONOS-Web-Design-System/loreley/commit/cbd166c0b79f3ea6868430daf194f8c2db58d532))
* **wireframe:** adopt prompt diet set B, the IONOS large brand digest large-brand.md; the small window is the Console's (Task 6f) ([4fa1ff6](https://github.com/IONOS-Web-Design-System/loreley/commit/4fa1ff68f674452e4ce9395db858e1dd8723867d))
* **wireframe:** IONOS large app-frame layouts rule; frame-choice.md places every frame with CompactFrame (Task 6d) ([917921e](https://github.com/IONOS-Web-Design-System/loreley/commit/917921e8188ba4b06291790bc065771d2cc15222))
* **wireframe:** prompt diet set A: frame-choice.md replaces the pre-12-07 frame rules; large-hybrid.md for photo hybrids ([6dc7d30](https://github.com/IONOS-Web-Design-System/loreley/commit/6dc7d3010652f09e7654f360574dfea183cfb535))


### Bug Fixes

* **guards:** check-frame-choice rule 6 keeps the cuts in the files the reset's rules replace (R28) ([04c2345](https://github.com/IONOS-Web-Design-System/loreley/commit/04c23455aba0195e0ae34afbc4012286d92aa81a))
* **templates,wireframe:** Task 6d fix round 1: the Editor in the shell, CompactFrame for named layouts, the corner prop ([a09dcec](https://github.com/IONOS-Web-Design-System/loreley/commit/a09dceceafbd3c43a6464e509378410bf5e3c754))
* **templates:** a Console frame no longer depends on render history; the fit primitives for whole words (Task 6g) ([bcf1a79](https://github.com/IONOS-Web-Design-System/loreley/commit/bcf1a7906f3905dd4bd2c5d32b3a331d91502a72))
* **templates:** app frames fit every contract-legal count; the site page takes the brief's words (Task 6c fix round 1) ([63d7e05](https://github.com/IONOS-Web-Design-System/loreley/commit/63d7e056be1efb45716bbf74106d9dc386de6f73))
* **templates:** filled layouts keep their words out from under the highlight; MasterDetail's activity time moves under its text (Task 6g) ([f959846](https://github.com/IONOS-Web-Design-System/loreley/commit/f959846cc021f26700972eb2c1726b65130efc65))
* **templates:** Task 6g fix round 1: the pill clears the mobile CTA; fill measured as shipped; site budgets in the composition; CI loads the UI faces ([fe35d1c](https://github.com/IONOS-Web-Design-System/loreley/commit/fe35d1c7fff4d3517947523edf9594962bdc06dd))
* **templates:** Task 6j fix round 1: the composer gives way only to a result or when nothing fits; budget chats at M (R48) ([3ed89d9](https://github.com/IONOS-Web-Design-System/loreley/commit/3ed89d93d531b76c60884da2647609d58bba6d32))
* **templates:** the Conversation shows its messages: sized by their lines, the result in the composer's place when needed (Task 6j) ([bee1f3a](https://github.com/IONOS-Web-Design-System/loreley/commit/bee1f3a81b1620e116752e959a7b4fee05737d43))
* **wireframe:** a photo hybrid's AI result is the shipped AiSuggestion, never a panel of kit parts (Task 6j) ([6ee6e19](https://github.com/IONOS-Web-Design-System/loreley/commit/6ee6e1931ee9967bafd0dc07aa5820e1a02ac196))
* **wireframe:** each AI highlight card states how its KI badge is passed (Task 6d, R37) ([9bd50a0](https://github.com/IONOS-Web-Design-System/loreley/commit/9bd50a04768f630c3cde978522ad8b99f4678578))
* **wireframe:** frame-choice.md scopes plain renders only; a photo hybrid keeps floating cards over its photo ([dcb9719](https://github.com/IONOS-Web-Design-System/loreley/commit/dcb97199a5497ed383bb5085ab19c4d4c147b64e))
* **wireframe:** large-hybrid.md states each embed-style family's frame in its own paragraph (R31) ([05bb5c3](https://github.com/IONOS-Web-Design-System/loreley/commit/05bb5c38b2c8c0e9c9dd69f9430f605679762bec))
* **wireframe:** Task 6h fix round 1: the photo is the canvas on background-full only; the hybrid's PromptWindow is a root child ([7ad797c](https://github.com/IONOS-Web-Design-System/loreley/commit/7ad797c7a7a9e704b9694a98065f43c197c0176e))
* **wireframe:** the IONOS large rules carry what the Task 6e run asked for (Task 6h) ([b5fc137](https://github.com/IONOS-Web-Design-System/loreley/commit/b5fc13764ac5b2fd634ff98fe88168ddbc69ca44))


### Documentation

* **templates:** the app-frame layouts' props contracts in the IONOS README (Task 6c) ([0f23f5d](https://github.com/IONOS-Web-Design-System/loreley/commit/0f23f5d20c13f67f12114a19985c6cbbb003710b))

## [4.1.2](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.1.1...v4.1.2) (2026-12-18)


### Documentation

* **uds-components:** update the outdated guidelines ([747adc9](https://github.com/IONOS-Web-Design-System/loreley/commit/747adc988b8c37015a9d88e3856255c2d5e0b784))

## [4.1.1](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.1.0...v4.1.1) (2026-12-15)


### Bug Fixes

* **jira-sync:** resolve with "Done/Fixed" when Jira names its done resolution that way ([0d66ce3](https://github.com/IONOS-Web-Design-System/loreley/commit/0d66ce3238a7fcf6caa6a89ca3b24426085b6419))


### Miscellaneous

* **jira-sync:** fix stale CI comment, drop unused mergedKeys ([ad09e99](https://github.com/IONOS-Web-Design-System/loreley/commit/ad09e9944044801427b9e5062dc33d2767c4f342))

## [4.1.0](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.0.1...v4.1.0) (2026-12-15)


### Features

* **jira-sync:** baseBranch for git-flow repos, and JIRA_AUTOMATION_TOKEN ([1d8e20d](https://github.com/IONOS-Web-Design-System/loreley/commit/1d8e20dc97b2e2b7e9bd52873b89973ec3979a17))

## [4.0.1](https://github.com/IONOS-Web-Design-System/loreley/compare/v4.0.0...v4.0.1) (2026-12-15)


### Bug Fixes

* **imagine:** find the script under zsh, and never a stale uds-orchestrator copy ([90cc0cb](https://github.com/IONOS-Web-Design-System/loreley/commit/90cc0cb0eadacdc6d307e2960c8e9547ab0062fc))


### Miscellaneous

* the repository is loreley ([54290e8](https://github.com/IONOS-Web-Design-System/loreley/commit/54290e827c959f435c086f5831352e4ccbe53f5d))

## [4.0.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.13.0...v4.0.0) (2026-12-15)


### ⚠ BREAKING CHANGES

* **jira-sync:** .jira-sync.json's `enforce` and `autoCreate` are ignored; ticket creation always asks first.
* loreley everywhere a person reads the name; pipeline files name the renamed skills
* uds-orchestrator is now loreley (migrates automatically; run /reload-plugins once). The pipeline team also installs loreley-agen@ionos-uds.
* **skills:** /uds-component, /uds-figma-build and /uds-verify are gone: uds-components looks components up; uds-figma build|verify <url> replaces the Figma commands. uds-usage-best-practices is now uds-components.
* **skills:** /uds-setup and /uds-audit are now the uds-setup skill's modes; the skill uds-project-setup is now uds-setup.
* **skills:** /design-system and /imagine are now the skills uds-design-system and imagine.
* **design-system:** /uds-design-system is removed; use /design-system. Old design-system page exports are no longer imported; use a UDS release.

### Features

* **design-system:** /design-system sets up any organization from a versioned UDS release ([057bfa0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/057bfa0d9ea92cea25885ef7f996938ed95b6748))
* **design-system:** connect the public UDS docs MCP and the release folder ([6b647e0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6b647e029eae383f531c4b91c5a37cdbad9446e3))
* **design-system:** sync builds component props from the Storybook docgen ([7f04c2b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7f04c2b5069f1aa01a4820bf46761178beefcd45))
* **jira-sync:** drafts before any ticket write; no comments unless allowed ([4da1089](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4da1089d5c34ec683441693ad5936ab39b4bd367))
* **jira-sync:** hooks move the ticket's status themselves ([4eaf34a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4eaf34a4d8666650b1a28822ba974d3bddf71524))
* **jira-sync:** Jira status sync joins loreley-agen ([9514038](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9514038e50aa51cc0fdee84313c84b50b3a563fd))
* **org:** generate the internal marketplace for Owner rollout ([4dfb3bc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4dfb3bc493d35e4dce7d7a205f412ffa9d3bfeb6))
* **skills:** /imagine and /design-system are skills (imagine, uds-design-system) ([2cd7222](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2cd7222202e7e994ea7062d2c062f3bc1ee4a2e6))
* **skills:** uds-components points to the UDS sources; uds-figma for build and verify ([c24d5fa](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c24d5fa8588af95641002fcfad97016f47d93a0f))
* **skills:** uds-setup — one skill for new projects, audits and troubleshooting ([c61b62e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c61b62ef594a7ff64b1e3a4fa263eade0ce5c5f2))
* two plugins, loreley and loreley-agen, in the ionos-uds marketplace ([3b75dd7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3b75dd74c9daa0beb17885734ec6c237166a0e81))
* **uds-design-system:** add usage best practices page to every synced system ([b8c1dc2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b8c1dc2d008f5d4a4f89b7d7a10eae97e18a0c32))
* **uds-design-system:** other-organization setup and shadow build checks ([db77de6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/db77de63a8d3b1c846c8ebd40a990c474345a70d))
* **uds-style-guide:** IONOS and STRATO visual language for designs and prototypes ([45f5ce0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/45f5ce017b7cf7aa71b37a2fdefd1b789a73b9eb))


### Bug Fixes

* **design-system:** check and update read Claude Code's file listing; setup finds the team's reference system; releases ship no agent-instruction files ([0e7c9df](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0e7c9df95d08c8990fa948c5f73425ecbe98ab67))
* **jira-sync:** a Jira that can't be reached says what to fix ([a5cb90c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a5cb90ca45407c51d2b62a41ed25be8e7837a9a8))
* **jira-sync:** a slow Jira never stalls a session; failed Resolves are kept; only this ticket moves ([c4ce407](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c4ce407597ada54c863c22a89ab92c9e751dc7d7))
* **jira-sync:** loreley-agen's hooks inline in its marketplace entry, so they load ([b8e1f4c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b8e1f4c9385bfd2f430cf01bd4a1473ccb03d9b5))
* **jira-sync:** the hook checks never hand a hook the runner's Jira ([444039b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/444039b7706749eae6acd09d8f08ea5d970a90ca))
* **skills:** imagine and iter-skill find their files from their own folder ([4cd1280](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4cd1280a88baa5e401ab935d6d709e9598c2b395))
* **uds-design-system:** shadow rules match how UDS builds shadows ([2d83770](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2d837707eb7f532669f276460e3edddd9b5c9cf9))
* **uds-setup:** troubleshooting points at the core package's spacing table ([00ec4d9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/00ec4d975ac48e56ca436107e1d661c6b425cb5a))
* **uds-style-guide:** the IONOS and STRATO visual language lives in references/ — no pipeline prompt carries it ([79b785b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/79b785be06c29cd30346776d2c4856074b27da43))


### Documentation

* loreley everywhere a person reads the name; pipeline files name the renamed skills ([7b75957](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7b759574d65c9bd75263832c380f471bb2d6f964))

## [3.13.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.12.0...v3.13.0) (2026-12-14)


### Features

* **ionos:** text that never clips — the template's HeadRow, a two-line result subtitle and context title, copy-true control labels ([1b66cf8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1b66cf80b0e40615ce381320bfa41697ce5ce126))
* **ionos:** the context card's row — an accessible icon, the context's words, a quiet cue and settle ([4ce4157](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4ce4157b07aee7ba2c510945254ed8b8c7f61e8f))
* **movements:** set-up opens on the input the copy names — its value types into a TextField, then the steps tick ([267f067](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/267f067908a094bca9045403ab2e147b1e66bd40))
* **movements:** wide and slim canvases keep one centred, partly stacked group — the context rides the card's edge, the sides stay empty ([2d0265d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2d0265d7b3d412a66689d59a735a12ac3ee7f82d))
* **remotion:** the motion and text-rendering rule is an animation's (`motion: [animation]`) ([3af03e9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3af03e9406b7e5f1c88564754b454ae9b852511e))
* **templates:** MomentLayout `movement` — a default floating arrangement per movement; pieces, contexts and a re-anchored result stay on the board; the floor grows away from the context ([30f996f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/30f996fb8ab930d7169265507302b5379759514c))
* **templates:** MomentLayout place override (focus/context/result rects, drops, floating pieces) and the focus canvas floor ([5caec6f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5caec6f5432e3c52ce997fc4c8d690506761cfd5))
* **wireframe:** IONOS large — pass the brief's movement as `movement`; the gather example uses it ([2348265](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2348265f2e1b592c4abbb04b299b5d568ccc4563))
* **wireframe:** IONOS large movements — the families stay, the movement fills them; place, beats per movement, words in the sentence ([4c82fee](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4c82fee0a6fab9a16b6f7605246aeb6512940297))
* **wireframe:** IONOS small — a numeric "Key moment by movement" table; cap 13,500 → 15,000 by the formula ([6c9bdd7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6c9bdd730e95f2c5d5d2b645f9dbd4ef45c70327))
* **wireframe:** IONOS small and large rules cut per reader — hybrids read no movement text, the planner no code ([b42dd93](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b42dd93768f8b22b5a03c38576b94c791a467b5d))
* **wireframe:** IONOS small movements — the families stay, the movement fills them; beats per movement; the AI default goes ([561419e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/561419e7e18e95f176d5e8c9be460bd0df6b0ccf))
* **wireframe:** movements — the words contract for codegen, each movement's words in order, its arrangement per class; no copy verb, no button ([88d7a36](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/88d7a36422b6361060ed54d8c82d6e6c5b08632d))
* **wireframe:** movements rule cut per reader — `omit:` blocks, a Stills table, a per-class every-movement row ([7a5b94d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7a5b94d37de1f7234f7af64fccc56b4cf5464e21))
* **wireframe:** non-IONOS movements — the small sentence names movement and words, a technique per movement, the words exception, siblings share the look ([09936aa](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/09936aa30644a2f61dd09e1221354545a3312ad4))
* **wireframe:** shared movements rule — twelve movements every low-fidelity illustration draws from ([bc17328](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bc17328f7fa461fa6931c6803d5e2b5081349b37))


### Bug Fixes

* **ci:** launch the layout tests' Chrome with --no-sandbox — ubuntu-24.04 runners abort its sandbox with SIGTRAP ([da1f58a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/da1f58a03e9eef8ce343309d25b3454689500f8f))
* **ionos:** `end` stays in the head row; the result title wraps and its card is reserved; the clearance holds with a taller card ([55bbd89](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/55bbd894c69bb292f5fb22638fb1c333b6a28b1b))
* **ionos:** a context title takes a third line before it is cut; the planner's title ≤ 3 words and ≤ ~20 characters ([4ef9fe3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4ef9fe3a6651a8cf3d95fc4e2b8f9a232cf50964))
* **ionos:** no settle check on `protect`'s context card either ([7e2eb50](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7e2eb50ef4fd48ca328e6f9756ed571db2a0a87e))
* **ionos:** the context card clears the badge and the glow; an icon row is always `row`, its glyph plain ([6cbca18](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6cbca18dfda07667f58492a80557a843d59b12c4))
* **moderator-skill:** enrichment and parsing no longer restate the movement sentences, siblings or words ([097fab6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/097fab6f88dfb84192d4042f70b63e28198f1205))
* **moderator-skill:** human-interactive's AI-window prompt example is a slot, not "Frau Weber" ([ae7b821](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ae7b821fca175374063553935c397558ecb9ee04))
* **movements:** a converging item on a wide or slim canvas is at least 160 px wide, so its word never runs past its card ([8e9fcf1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8e9fcf130d04fa3fee8511e41210373c2bc75de7))
* **movements:** a set-up with a typed input takes no result card; its value ≤ ~28 characters fits the field; one home per set-up fact ([95aea9b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/95aea9bda440180cfc869dad05978eb11523d12d))
* **movements:** gather on wide and slim canvases centres what rests; its items start around the card, below the lowest its head row reaches ([5ad4de8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5ad4de87b9d721ca5ad239cd05c310f397138eba))
* **templates:** place focus override re-anchors the default result, clamps to the board, drops the ghost context box; pins the tall slot floor ([3c60a84](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3c60a84613d8beb025b80fe7ac6c6b92068fd0df))
* **wireframe:** every movement table has a row for every id; IONOS small motion's movement sentences are `omit: hybrid` ([36d6fc5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/36d6fc51fc8a360c09d525f048435f132a5d6679))
* **wireframe:** IONOS large movements fix round 1 — a claim plays its movement, the AI board types only the brief's words, pieces take their box ([8217e12](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8217e12cf1b9b0dbb00a9a5ce05d0789a1206c8a))
* **wireframe:** IONOS small movements fix round 1 — connect in a key moment, a hybrid keeps its board beats, write's AI branch, no literal sample words ([c3900e7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c3900e7db6dfe7635b3955cf9eef4053fd390413))
* **wireframe:** movements fix round 1 — a movement's rows are allowed, find has no cursor, the movement's technique wins, words are not labels ([0c7f69d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0c7f69da81ed26feeca636e850fa7e44a8423b76))
* **wireframe:** movements rule keeps its own limits — two converging items, labels from `labels:`, no quoted done word ([91dee84](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/91dee842669f8a5fab1f6bdc997641c0086864c5))


### Miscellaneous

* **check:** guards for the per-reader cut — `omit:` markers, the per-movement tables, CI ([b3cc90b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b3cc90b5474d1e6bc1bf56c66d970cf1fd6cd4c7))
* **check:** mirror agent-svc's `stage` scope key in ruleScope() ([77d8a3b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/77d8a3bbb430ba96c08c284b171024f6cad6d1b7))

## [3.12.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.11.0...v3.12.0) (2026-12-10)


### Features

* **ionos:** a natural cursor for IONOS large — curve, hover, press, drag, rest ([4eea432](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4eea43222b12ca2d48e1483ab7842f0b212f0eb3))
* **ionos:** Bleed — full-width content inside padded cards and windows; SkeletonBar takes a percentage ([632e05b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/632e05be2d76a87fcc766ec63196b145fc36ebbe))
* **ionos:** CheckRows — IONOS large's tick boxes (UDS's Checkbox drops KitCheckbox's label) ([f858612](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f8586123ca1e97790a02ab30dbea13bd262b75ef))
* **ionos:** cursor phases carry travel and since — continuous values follow the cursor's real timeline ([c345517](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c345517e735bbf668a0168c883ec1f5a97f0499d))
* **ionos:** FocusCard (board focus card, no title row) and a compact InlineAiThinking ([9cc0dfd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9cc0dfd4c6893855ea7c1ab576c13690c40c3262))
* **ionos:** interaction pieces — chips, menu, select, more button, drop zone, list rows, slider, accordion ([eef8638](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/eef863807b91276f3520216300650f9764db014c))
* **ionos:** IONOS large focused card hugs its content; menus open over it (focusOverlay) ([b0e8f58](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b0e8f58a16f9a16d6d2f99d8646b8971210d8f76))
* **ionos:** large-format rule — two board layouts from MomentLayout, replacing the product frame ([4524816](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4524816a0521365ee6f4fd28851f36ca27f17384))
* **ionos:** large-format rule round 2 — natural cursor, interactions, layouts, margins ([e8b1986](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e8b1986d034c7bfaa6f2ba4aeb27bd75700c6723))
* **ionos:** MomentLayout — the large-format layouts own their arrangement, canvas and entrances ([636a0ef](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/636a0efe9ae5d414909f5bd6ab4f900ff0ae1e1e))
* **ionos:** MomentLayout geometry — the approved arrangements per canvas shape ([1c5c4e7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1c5c4e7ed8b7784d6d4c42742ab441119127a985))
* **ionos:** six condensed site and app layouts for the window behind the card ([984e311](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/984e311f508396b04d9ee12ce266be82f7a18cdb))


### Bug Fixes

* **ionos:** a window resets the inherited Bleed inset to what its own body applies ([2c2e678](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2c2e678137dd801aecf042f7d121f2bf220c2a16))
* **ionos:** booking columns compact top-aligned, dark hero gradient opt-in, muted day token ([d29a967](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d29a9679082fa3cfe872978185d5ef916f4e77f6))
* **ionos:** booking service list is natural-height cards, right column clips ([1586109](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1586109be991b7e2002da5bc0f242cce7536ac14))
* **ionos:** cursor review round 1 — carry enters with the card, entry outside the card, arrivals after landing, carry clamp ([7321c2b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7321c2bf3ba17d3e27a6965cd5e4e44ed7604f9f))
* **ionos:** fit the cursor's arrivals into the clip — the rest by the Hold, never past the last frame ([bf0b05b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bf0b05bba56f7bd70c9cc26c5ab20e5d00ba4bf8))
* **ionos:** IONOS large 9i fix round — precedence (3) agrees with R7; the small chat card keeps the request on two lines ([ca41000](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ca4100099aaecd38c76fe31b94f4e1dd5dafef8d))
* **ionos:** IONOS large 9i fix round 1 — TextField keeps the typing head in view and takes an unset value; rule wording ([6b69967](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6b69967529a946eeed2fde0d029862f9eeb0de8c))
* **ionos:** IONOS large 9j fix round — b.h stays the slot's height (FocusCard's limit by context); neutral placeholders in a MomentLayout window ([5bed5dd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5bed5ddf6e1d4fd41dc859579125d0df16784393))
* **ionos:** IONOS large cursor rest keeps off the result card's title ([1d4ab14](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1d4ab144437c596bd87a56b5b8377844b56126ce))
* **ionos:** IONOS large result card overlaps the hugging card's padding at most, never its content ([250701d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/250701dda824009a9fe4dbd3dd7d8ca55d385370))
* **ionos:** IONOS large round 2c — drawn TextField, cursor rest, ChatBubble lines, DeviceApp file, no "IONOS IONOS" ([994e447](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/994e4479d7e56af6cd669e9b3fa0f562a0844e15))
* **ionos:** IONOS large round 2d — the focused card fits its content and grows within the canvas; neutral placeholders ([6910887](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6910887d3b17cb5c70f91dafd21d63fe964fe7b3))
* **ionos:** IONOS large round 2e — a copy with no action is a show moment (no button, cursor or invented verb) ([a876e93](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a876e93449b083ecd205ddc6d18f05e243bcef71))
* **ionos:** keep uds-wireframe SKILL.md byte-identical — every low-fidelity prompt inlines it ([33e4a00](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/33e4a0060ad6fdbe9a14c836fb083ccc89cce1dd))
* **ionos:** large round 2 fix wave — straight held drag, pinned interaction metrics, list-type fit, BookingSplit photo ([eaf52f8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/eaf52f8af2baa3409ca40450e4ec81aa7b025ff7))
* **ionos:** large-format rule — a brand interaction's outcome fades in on the action's since ([9a7a7d1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9a7a7d1a288b8ea26eab73eddb617ffdea286118))
* **ionos:** large-format rule — a kit control in the focused card; it replaces the hybrid embed geometry ([88024cd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/88024cd4e9225ce86b5b2b6fcac76616414ccb8c))
* **ionos:** large-format rule — a result card only when the sentence names one (the gate's wording) ([90eccfa](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/90eccfa2afe3580ba39fcd7d9f46c958ad639058))
* **ionos:** large-format rule — continuous values follow the cursor's travel and since ([a345b35](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a345b3560c5e134ade8b722fc38cbdd135ccb4d2))
* **ionos:** large-format rule — layout precedence, a typechecking example, the context row, cursor and loop ([763e36d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/763e36d2fed3567ec802b5ae71b456b38eb5a059))
* **ionos:** large-format rule also replaces embed-inline-asset; budget 12,500 ([162130c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/162130cd487a6184a780f732e4bf37b7aa695043))
* **ionos:** large-format rule review cleanup — brand timeline example, tie-breaks, plain AppWindow, trims ([a05279c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a05279c774ae1fa0c8ae986962d00b9e962be16b))
* **ionos:** MomentLayout loop exit, light-scheme board, badge and result only with a focus ([33bcbd1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/33bcbd183abdd7b4c0888cccc12e22fecdc9b2b4))
* **ionos:** MoreButton is the approved ghost button; accordion open title blue; clamp NaN ([d022b59](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d022b59ac0a9a3bd61042e38f3ef741cbd9f1a82))
* **ionos:** site layouts - hero bleeds and fills, booking calendar digits and spread columns, scrim ([3a60750](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3a60750427ef69c6857826a32cb1735fb4eef339))
* **ionos:** T12 fix round 1 — the tall phone 360 high and centred, the phone card filled by its block ([6db3880](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6db3880194b566c16a2864cc398fc041ed40ecbf))
* **ionos:** T12 fix wave — window inset under MomentLayout, DeviceApp number forms, slotted rule examples and label caps ([4056073](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/405607357bdb761014a6f722afd06bfea2516b3a))
* **ionos:** the prompt pill sits on the approved pill's centre line; README lists InlineAiThinking compact ([19b7c9f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/19b7c9fceac793abea56b5397d2dea648f6a3a0d))
* **skills:** the Root contract drops its repeated passages; agent-svc fills its {brand} ([9eb9cbc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9eb9cbcf21e67b9ef004854d78a69440d8c2b0ff))
* **skills:** the Root contract's DEFAULT_PROPS brand is a valid literal, brand: 'ionos' ([9353011](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9353011c4b985e7bef0c1b2fbf9bf20a5fc79051))
* **skills:** the Root/VariantProps contract reaches every brand ([5bdeb04](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5bdeb04e0d0ea4d0a960ee4123fea3e66683a5ff))


### Documentation

* **skills:** uds-ui-core and uds-wireframe keep their rule tables, hidden from codegen ([6dd4c41](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6dd4c4110249cbde5758e656f261429445879f2d))


### Miscellaneous

* **skills:** codegen sees no navigation, MCP or other-brand text; the identity principles are IONOS's ([8d33598](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8d335980e95142daed7fceee4c9bff36325c01e4))

## [3.11.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.10.0...v3.11.0) (2026-12-03)


### Features

* **imagine:** ask for the copy beside the asset for every illustration request, not only small canvases ([2c673ec](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2c673ecad557ea2a1c1f78b7bf7fad5bacc2d29b))
* **imagine:** collect the person's words instead of writing the brief; a helper script does the calls ([e0684d4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e0684d488467499267fbe7b525691ede76e34487))
* **planner:** an illustration feature names the feature, not the composition ([dd038af](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/dd038af756f03a6512b51ab5a3fb3a3dbb1b421d))
* streamline illustration briefs — /imagine keeps the person's words, the planner names the feature not the composition ([83e1a1e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/83e1a1ec3e39869fa78ae4572de2955cbbeb6515))

## [3.10.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.9.0...v3.10.0) (2026-12-02)


### Features

* **claude design:** command for claude design setup ([8d7b770](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8d7b7700b1413a3021b2e8e1e7a95fe0e9944546))

## [3.9.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.8.0...v3.9.0) (2026-12-02)


### Features

* **ionos:** AppWindow device mode — the window is a mockup's screen, edge to edge under the bezel ([2767fc2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2767fc29427822fabd4f01a6015bee65b692af33))
* **ionos:** AppWindow device screens at the device's real size, filling the mockup's screen ([7c4dbc8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7c4dbc8ecc8834c67bb1cdf594e7404f4046259f))
* **ionos:** ChatBubble, StatusPill and ResultCard from Figma 834:19622 / 834:19620 / 834:19621 ([4588b12](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4588b12258acfe86f84f5b2cbedc2d1870086559))
* **ionos:** German hyphenation for the wrapping tile and card labels ([565989a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/565989ae42ec886e667cfb1cfe0fbb4011c18eb4))
* **ionos:** PromptWindow typing — prompt-simple starts from a minimum pill, prompt-full keeps its width ([3b7922b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3b7922b1eacb108944bc15e4d1b047f97c193880))
* **ionos:** R19 — the AI ChatBubble thinks with three dots, grows and streams its reply ([8e15da4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8e15da498e9825fbc366adf9b593d7960c0d3ac1))
* **ionos:** R21c — DeviceApp owns a listed mockup's physics; codegen copies the row's values ([0072d7a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0072d7ab93638871d51fbe93da237e366697de1f))
* **ionos:** R21d — list and dashboard screens fill by construction; a chat's history is grey ([0f99954](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0f999540f66ba7f15ff0db22a9a85c351da21654))
* **ionos:** R21f — device screens at the template scale by default (low fidelity); real points for high fidelity; dashboards grow codegen's chart ([bb4c485](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bb4c4855bdbc1af2f1811420341221bc02578a8b))
* **ionos:** the thinking lines animate themselves on one template clock ([e19d3ea](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e19d3ea79aa14eb48ba651a7ff422c458ffda0e3))
* **ionos:** the thinking process writes on and breathes — no sweep, no shifting gradient ([622fcb3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/622fcb331ed174529e515d1deaa58a0e1959ba93))
* **prompt-window:** IONOS adopts the new prompt-window design; submit is always the filled paper plane ([e55656e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e55656e558df8c764b2eafef276c7cbb86772d7d))
* **rules:** IONOS illustration pieces — chat, status, result and device mockups picked by the screen ([2f51e7f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2f51e7f493366fd252df14e9afc303bdc6b69aaa))
* **rules:** IONOS moment in app on a device is framed by the listed catalog mockup ([613affe](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/613affebe89b66c3b49cbd5a0f85b659562197a3))
* **rules:** IONOS small-format — four layouts from the IONOS pieces ([0b72918](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0b729181e2fa2de2f60e8cdbea1248ccfba296f0))
* **rules:** IONOS small-format motion per layout; AI-animation templates are for larger canvases ([11f9710](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/11f9710022d47665c1454cd04cb1b6e9b2db5b86))
* **rules:** one shared owner for device mockups — device-mockups.md (physics) and device-choice.md (which mockup), for every brand ([75d5953](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/75d595342938b02a0f103e7a255a015d9e757ef0))
* **rules:** the IONOS pieces rule is the one device-choice table; its gaps filled ([f06133c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f06133cdce83db75f51e1b9f4cf66c1301de7830))
* **rules:** the shared Figma cursor is the only pointer, for every brand; Unlimited example names the M badge ([d5a6271](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d5a627183850d981273d311a6a270b6e5050dfb6))
* **templates:** IONOS AiThinkingCard (process/result, open body) and SubContentCard (dark/light) ([c12c2ba](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c12c2ba093d22cc3bcba24bf0b6b4084155fe1b7))
* **templates:** IONOS AiTile and the illustration button (default/ai) ([bc9c9cc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bc9c9cc5578b91575c5aee3ae2e73ac1868851ab))
* **templates:** IONOS BrowserWindow and AppWindow ([7d8bc90](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7d8bc904a20ef6f22f314a6c992602c02664f7c0))
* **templates:** IONOS illustration constants and shared parts (skeleton bar, AI text lines, badge slot) ([5141666](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/514166618befbb9095267d3f417f625860c3838b))
* **templates:** IONOS InlineAiThinking (plain/focused) ([3fdb484](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3fdb484544100baed8696d98bc8400cda6ce9cef))


### Bug Fixes

* **ionos:** AiThinkingCard glow breathes when AiTextLines is among its children, not only with no children ([f4113f3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f4113f393e1e32bb647f539e943ea242c57d07fa))
* **ionos:** AppWindow on a phone keeps the top and bottom safe areas clear ([0e6838a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0e6838ae5649b696b14d8a2acaeb2d7ac04507eb))
* **ionos:** AppWindow's logo and product name sit on one baseline ([954a21c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/954a21c43323c3cfed417186c14e539dbe9523c5))
* **ionos:** BadgeSlot opts out of preflight max-width; every ai-badge placement uses BadgeSlot in a 0x0 anchor ([55e77d0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/55e77d0ea4766c8727bdf62a58682a0313517891))
* **ionos:** ChatBubble with an empty or whitespace-only text draws the skeleton, as with no text ([c1bfb8e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c1bfb8ec6f6c9e2e8d2374b406c2ae111ded51bb))
* **ionos:** cursor tip ~90% across, ~85% down the button (clear of a wide label) ([80e5de3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/80e5de3b11619382dc5f8b1d5e7d9251d168f7eb))
* **ionos:** file pills hug their label; the cursor tip rests at the button's lower right, off the label ([4b5ec32](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4b5ec328edce0cd907b5b5430b34e0913833d266))
* **ionos:** hyphenation leaves acronyms, addresses, file names and versions whole ([60c2cc0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/60c2cc045b0080659ed5ef2a7e193f8226a2aa9f))
* **ionos:** IllustrationButton centres the label's cap height on both axes ([1d69216](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1d69216a425e519a59a7d33dd9a6c93d302212db))
* **ionos:** InlineAiThinking's thinking beat starts at 25%, as the motion rule's beat says ([2fe42ee](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2fe42eeb860222f1b32e67597419f8e623470908))
* **ionos:** no bold Overpass — the card title, ai-tile label and app name are SemiBold 600 ([0a85d25](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0a85d25e3796e67437da14e959a6b7e1a9af69ea))
* **ionos:** phone safe areas only as deep as the logo and texts need ([9aa2edb](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9aa2edb71085563b8f75ddcc9f66af2f4b11b3a2))
* **ionos:** R19b — the skeleton reply's bars stream at constant speed; no bar pops in at half its width ([92e67ec](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/92e67ecbac8d2c6ab4ef56dc20fc513265101368))
* **ionos:** R19c — the chat bubble aligns itself: the reply on the right, the visitor's message on the left ([3120e4e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3120e4eedbd3c9e3ac1a0b7afceb1472f9a241a5))
* **ionos:** R21b — device={true} keeps the pre-R21 layout exactly; a cut phone keeps its chat's newest messages in view ([8ee3412](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8ee341221df32bf2888211c36359e1398c7a61e4))
* **ionos:** R21f — a low-fidelity screen keeps a least template width (phone 240, iPad 180) ([3e9b5d8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3e9b5d8dec28c18cd6fb58cc0c5ccdf78b033b87))
* **ionos:** R32 — the AI chat bubble's transition is continuous in the PNG and the delivered SVG ([dfb564d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/dfb564da6ba830221f9d6f95f962d23c1945be42))
* **ionos:** restore the two required anti-patterns (hand-drawn pieces, heading/body in the asset) ([c29f337](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c29f3378142882efe97db95fcc589111496ac5e7))
* **ionos:** SubContentCard children span the card's inner width ([4cc6629](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4cc66292004909bb8eed0f1bd08d3cd1f7857a8d))
* **ionos:** the AI card's glow breathes only while it shows its own thinking lines ([bcf1fab](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bcf1fab5d05c66d3a800800acf57e99dbd201f87))
* **ionos:** the AI card's title line is Figma's 23 px, so the card is 135 tall ([74b929b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/74b929bb4c08af8e0c23d4417d0f26b754e04f3d))
* **ionos:** the KI-Badge casts no shadow ([298d71a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/298d71ac3f3320f9c9af0c87cacbe3a5873bf30b))
* **prompt-window:** IONOS prompt-full takes the new design's type scale (15/20 at 440) ([1a3c204](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1a3c204756963a8bb6fa58f236af10e32172336b))
* **rules:** a mobile scenario on a tall canvas uses the phone mockup when one is listed, else a phone-shaped frame ([2bdbda8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2bdbda882d62654b59c5590b077975e1255f1695))
* **rules:** an IONOS device mockup matches the device the copy names and is always cut by the canvas edge ([b93e7e8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b93e7e8c65b4db5c92228236440a9bf5bcc58316))
* **rules:** IONOS motion rule names the template-owned thinking shimmer ([ef3e815](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ef3e815af25b1536f381f0c8b2b4168a4daad011))
* **rules:** IONOS pieces rule - the status pill floats, a finished deliverable is a result card ([889187e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/889187ea9559a022ee02160dcfce42047f25de2f))
* **rules:** IONOS small canvas top to bottom; context tone by prominence; certificate hub ([04cc173](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/04cc173f0642cf905231f4ff71d2689abc5e205e))
* **rules:** IONOS small format - moment in app's window is cut by the edge on purpose, its bar stays 8% in ([3f1fc1a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3f1fc1a70669c7fa4f0136c65684c4e85765c464))
* **rules:** IONOS small motion names the ai-badge file only when listed; the ai-tile enters; the press ring is section 2's ([3ed235d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3ed235da8058677b341340d159df816afd8d129b))
* **rules:** IONOS small-format bans a PromptWindow (its gradient send would be a second AI marker) ([203c72b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/203c72bebb908118f58bc9c0af61c193f627bcf2))
* **rules:** IONOS small-format motion review round 1 — the key-moment ai-badge lands at the moment, cursor travel ends at T.press ([33238ef](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/33238ef9f7ab0095a4ec7b58da89c5e73d2c40f2))
* **rules:** IONOS small-format review round 1 — context left edge, unclipped ×1.3 pieces, AI result keeps process ([56bdac5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/56bdac535e5884d9f4f0163e7d3c4e8022db5253))
* **rules:** no IONOS row in the shared wireframe SKILL.md; the small-format guard allows the two IONOS same-path replacements ([1f635fd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1f635fd9469d3d0a73c92ffea61fdb1c25a3eb04))
* **rules:** R15 — the mockup box keeps the PNG's aspect; a plain list is a phone; the IONOS pointer names the slot and layer; shorter shared device text ([9f3798c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9f3798ce7e9030627fea7c30c1ba53b91e14c4c7))
* **rules:** R15 addendum (R14 e2e) — device first then iPad orientation; one scale factor; AppWindow device needs no wrapper; ResultCard is the outcome summary ([7a82b86](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7a82b8606d26a02bf42df473cc4db424328e4e98))
* **rules:** R18 T1/T2 — an iPad is landscape by default; a listed mockup is used as listed ([cc642e8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/cc642e8c58281713dfd853586cfb09c7eb66f1e3))
* **rules:** R18 T3/T4 — in the IONOS small examples 'result card' names only the ResultCard; one board 765:6226 example ([338dda9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/338dda92b755ef7b66daba2d54af9efb33c39daf))
* **rules:** R21f — a low-fidelity device app is drawn at template scale, not the device's points ([409d62f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/409d62f9b95ef4769d8b6620b7c5982868d710fb))
* **rules:** R22 — IONOS small-format scoped to drawn moments; a result card's title and subtitle are the body's outcome phrase ([d174eaf](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d174eafb55a718a8e5ca33ec6ed9685fd1d760df))
* **rules:** R23 — the IONOS AI-animation templates reach IONOS small composites again, as in production ([1c6950c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1c6950c001b12e6fe2d3a4302d321dd9486ce881))
* **rules:** R24 — the AI chat bubble is a chat's only thinking and reply; DeviceApp draws a listed mockup; a tablet app is moment in app ([46892d8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/46892d84f07f041c4c4227f3415368d2094aae71))
* **rules:** R26 — a finished outcome is a key moment with its result card; the canvas bottom for DeviceApp; a separate thinking card ([d84f841](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d84f841a9a2fc509b794bbed9d0b5067594ea2db))
* **rules:** R27 — a listed device's app takes layout "chat", "list" or "dashboard" (stats first, the chart last) ([0fd267a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0fd267abe1d40df038c65bbe194c7518ea37dd13))
* **rules:** R29 — a stated outcome always gets its separate result card, also beside a shown deliverable and in a named app ([e307bf9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e307bf9991db0d886d0d4ba8e59e28e7746705f7))
* **rules:** R31 — in floating pieces a result card lands below the last pill, offset left ([f78bf52](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f78bf5274dbde284daa4681ee9df6afd2d9b1f51))
* **rules:** the cursor is placed at its listed size; restore the morph examples and motion sentences Task 12 trimmed ([fbbc0d4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fbbc0d4f48d810d23ec0fa832b99bf6e8b436c05))
* **rules:** the fallback skeleton carries the IONOS hug in code and labels STRATO's numbers ([18e62be](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/18e62be3109f543963ca286b357f7883cc7abd58))
* **rules:** the fallback skeleton's prompt-full type is 15/20 at 440; the import example drops sendGlyph; IONOS ignores leadingIcon ([9836271](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9836271154a21b176ddcb57c63f3ff8be442765c))
* **rules:** the IONOS pieces rule reaches only drawn IONOS moments; small-format.md no longer points the planner at it ([38611f4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/38611f4826354ac06614422388f14c949e787148))
* **rules:** the IONOS pieces rule's heading no longer repeats agent-svc's '# IONOS illustration pieces' block heading ([2f09605](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2f096055aac6e8a73ea1bb83d2b6078d2df58631))
* **rules:** the light context card's example no longer collides with board 765:5806 ([2ea878c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2ea878cbd6dea6d1ff74a0b9da5372a89987939c))
* **templates:** IONOS AI text lines show the full sheet gradient by default; shimmer only moves the position ([668a892](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/668a892b3dc958aa32b8806f3e50b34b0c56715a))
* **templates:** IONOS labels keep descenders under overflow clipping ([9b399ff](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9b399ff58490b830d20d4c5f410fceb8bbd50556))
* **templates:** IONOS pieces keep long copy and narrow widths inside the piece ([a785f34](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a785f3426833235f48fc92f2bfd0ca2f7811ba68))
* **templates:** IONOS text-line third bar is a fixed 130px; skeleton bar takes height 8 or 12 ([55d25fd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/55d25fd011f7ad39d812e7b8429c66bfae7399e3))


### Documentation

* **ionos:** R32 — the span drift numbers as measured on visible glyphs (median 0.2 px, up to 1.5 px; a word moved in 28 of 2010) ([8eb1975](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8eb1975d7394c91bea61cce84058c1c4a96a81f8))
* **rules:** IONOS KitText weight="bold" is SemiBold 600; never above 600 ([39b34d3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/39b34d3aee389de0a5bcbc6ba248717f53e8fdb6))


### Code Refactoring

* **templates:** IONOS glyphs render through FlatIcon; clamp press; pin the AI button angle ([94b0853](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/94b0853796507333155479b15d869cf7d134af97))

## [3.8.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.7.0...v3.8.0) (2026-11-26)


### Features

* **stage:** character frame + pair slots placed and clamped on any canvas ([ba87648](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ba87648c9c7203c546a0cc6e9f7a815765bb23cb))
* **stage:** each product's key moment drives its foreground; no moment = empty; icons float ([720aead](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/720aead933737732db5af16ed05c63fb52f1cf0b))
* **stage:** each STRATO product pins its stage card type and frame image; the icons card is spelled out ([e476f5a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e476f5a30238b0c90d068011f02fb8b41fcc44de))
* **stage:** StageCard/StageBadge — the stage glass card on the shared AI material ([1a8ed5f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1a8ed5f7fb8065c70ef2d25510e6220cdfe06823))
* **stage:** StagePair — the pair's two boxes in the character frame ([cccbed6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/cccbed6f2dd475a0c5d5434d8186adbd64f3ee1d))
* **stage:** StageTile and a data-URI glyph renders as a white masked icon, not text ([3a3426e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3a3426ecda3c353849029d7ffb7d25dbd33303e7))
* **stage:** the stage frame shows the product in use for the person on stage's business ([4928457](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/492845798634ae4464c311f9243940d9cab5ed4e))
* **stage:** the STRATO stage foreground rule (four types, three background kinds) ([d64be16](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d64be16f734e7de723baeaa432d8c7ddc43e897e))
* **stage:** three layers and the Figma character pop-in ([d513cd8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d513cd83490cba2aa9dfeb8f1e436322fc5aa84b))
* **strato-ai:** one AI material at the Subtle level; the prompt window reads it ([6cfb4cc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6cfb4cc558f465f880bfeba78ed9dc121c0cc5d5))


### Bug Fixes

* **stage:** a non-AI badge never shows the AI sparkle; badge glyphs are white ([b808c45](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b808c45f612ed434c264af3bdda1650d3d77a96b))
* **stage:** entrances on the shared curve, 6 px drift cap, the card grows in place ([ae52446](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ae52446bf6d52a872796e01f1771dfa70d1dbaf4))
* **stage:** quote the data-URI mask url; pin every mask property ([afffe0c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/afffe0c9a14b9e2f6434f9ebfc8825c95af802ef))
* **stage:** StageTile size is px, clamped; the glass card clips its content ([7958224](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/79582248cef07908733c366fce1084094fafdc4c))
* **stage:** the card hugs its content and centres in its slot; StageText defaults to the Figma headline ([9c9b36e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9c9b36ee8671eb89c1db701601d83da34e2abbd9))
* **stage:** the card's text is Poppins with the window's halo; its glass saturates ([676e2e3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/676e2e3feda4933e26cb8ebd6f6260361b1c0e71))


### Documentation

* **stage:** legacy leg sizes are a record, not a mirror; document the pair ([ae06352](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ae0635212977d36ad283089e7ea5de88c84de1f2))
* **strato-ai:** README describes the Subtle material ([d0d6196](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d0d6196ef4703b61985654bf7540c83c01cc444c))

## [3.7.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.6.0...v3.7.0) (2026-11-16)


### Features

* **asset-moderator,ui-core:** point every small-canvas mention at the highlight moment ([f5a7db5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f5a7db5794de8a5ac18428ac60174d1fb1f92192))
* **motion:** one moment per tile, a quiet background, state layouts move their context ([ab9f540](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ab9f540f4199ce3867a4e6fd31baf8d30ab28136))
* **small-format:** a badge keeps the brand product icon; labels are the body's own words; the hybrid badge is a slot ([0de95f0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0de95f0115a8f1bac894432bc4c57ede611818a4))
* **small-format:** state layouts — badge, station, cover, centre — chosen from the copy ([307156d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/307156d7967b9092f0d03e40eaa0d542326d3919))
* **style-guide,ui-core:** STRATO AI concept from UDS core 0.42 — blue→cyan with a white label ([f544e5a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f544e5a7dc78bb9ed9e006dcb2b0b8bd9e72b3a8))
* **wireframe:** small canvases draw a highlight moment — one shared rule, colours from tokens ([132d37c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/132d37c1f574597d83129c8138dcb7c61beab0c2))
* **wireframe:** small-format motion — story with a climax, UI interaction, icon story with background motion ([57c10b0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/57c10b0b818ab14f4648f3dd7c0d5138f472e146))
* **wireframe:** the small-format sentence names its type; brand product icons as the hero ([8a47dcd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8a47dcdf3cf4548099fa45194436cb8a99cfae9f))


### Bug Fixes

* **skills:** small canvases stop reading the frame rules; every hybrid photo is the central object ([df3ed89](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/df3ed894366cf377f987be9fe928f74f4f867cca))
* **small-format:** a brand product icon is resolved in the product tier of the icon index ([b06dcf3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b06dcf39992614f618caca15866fa51dd7a12d61))
* **ui-core,asset-moderator:** scope the small-canvas embed paragraph; drop the image-card alternative ([a4b4220](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a4b42205101a2bf9c6adfb58f6353e4655736220))
* **wireframe:** motion rule only where a highlight moment is drawn; the planner names the cursor; two frame rules leave small canvases ([3d66efa](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3d66efa48523cb84a9577f2f6a44294efa11bc03))
* **wireframe:** small canvas follows the render's canvas for brands without one; SKILL.md small-canvas exception ([dd4e40d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/dd4e40d044c58fd61cc464aab067f18eec4af101))

## [3.6.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.5.0...v3.6.0) (2026-11-11)


### Features

* **ui-core,wireframe:** frames keep their real shape, the canvas crops them around the pivot ([6c42da3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6c42da3b3e0974cdc9962fe1a27e18cb2aa732f9))


### Bug Fixes

* **wireframe:** shorten the motion pointer in demonstration-frame ([fa8b1f6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fa8b1f603d7ea4a02f25f37a01a355e84dbfc0b1))

## [3.5.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.4.0...v3.5.0) (2026-11-10)


### Features

* **wireframe:** one shared motion-choreography rule for every animation ([6a32a84](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6a32a84467fbdc74fc45184aba2a3dfabb301732))
* **wireframe:** STRATO small-format rule ([f6469ad](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f6469ad771591e94a84b353330fa5718ef7886a5))

## [3.4.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.3.0...v3.4.0) (2026-11-06)


### Features

* **strato-stage:** the waist sits on the content bottom (8 % margin), head-to-waist 588 ([ace7913](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ace7913fc624eeb738adebfe84e8035e3e070469))
* **strato-stage:** waist-up placement, never clipped, portrait growth ([214edfa](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/214edfa97f67bf52e2c637f4c89d55b55b442170))


### Bug Fixes

* **strato-stage:** clamp the visible interface, not its glow pad ([42ef7c5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/42ef7c599ea789f7f9f7e36245aeecb2711ddaa3))
* **strato-stage:** keep the interface above the bottom margin and at chest height ([7bae9b6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7bae9b6ceb1350bb8a7975a2a05f541198b10c34))
* **strato-stage:** the face-safe push is continuous ([4830ebc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4830ebcf3f58df59c1efbe793f37d8223abe117a))


### Documentation

* **skills:** illustration canvases up to 2048 × 2048 ([2922880](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2922880c753c2e53d8675bb4e9eff075fa2c5fc1))

## [3.3.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.2.0...v3.3.0) (2026-11-05)


### Features

* **strato-stage:** Figma-sourced stage geometry, fit and interface slots ([2bab03c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2bab03c3d981606169916a808f4e655fead1c3c8))
* **strato-stage:** option-B motion, layer list and StratoStage component ([5b05611](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5b05611c2b97be5f5db23efbc27d7a471f069e6d))
* **strato-stage:** prompt-window leg canvas with glow room ([93024f6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/93024f62f8e2563779f0827c2cb49976f707ddcb))


### Bug Fixes

* **ai-animations:** the AI CTA template follows KIT.md (glow resting, loading + loadingSince) ([93c6c12](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/93c6c12b3d4db579076c15f51053e8d35fb70250))
* **strato-stage:** bound the prompt-window walk, reject bad slots, resolve escaping imports (R37) ([1d13b24](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1d13b24cdd09a4fc9baf80a65e83a117755c075f))
* **strato-stage:** clip the interface to its leg canvas ([ac96a21](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ac96a212b34dd95cd5f21b8bd180c38a7a9d0768))
* **strato-stage:** escape Tailwind preflight; one stable interface tree with still/animated phases ([c032d7d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c032d7d4ebf7c70a29ede75aae392ad18d0c7cba))
* **strato:** logo rule for the unpadded UDS 0.43 brandmarks ([ead9c72](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ead9c72d732ff7f5a2d236ecd8fe7b2f4f232785))
* **strato:** name the wordmark/cube SVGs, bump templates to UDS icon 0.43 ([31c1cc4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/31c1cc41c4994950581e94e39c7f7ae220679d0b))


### Documentation

* **strato-stage:** correct the frozen-tree rationale ([d7f4de1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d7f4de11b5534779872420da058edd9b4861f6a7))


### Code Refactoring

* **strato-stage:** two layers — character + floating interface ([de8dcfe](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/de8dcfe0a09f55d83c975221a39031dafde8bfd5))

## [3.2.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.1.0...v3.2.0) (2026-10-26)


### Features

* **persona:** persona reference fragments, no-twins gate section, personaRefs docs ([d9d892a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d9d892ab978eabfe1a0c5f5972f533d160b189a9))
* **persona:** supporting-cast catalogs for the invented people beside a persona ([a9bbb05](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a9bbb05325278dc6f1f448a52ca3aae106229b29))
* **showroom:** strato personas rewritten from turnaround sheets with personaRefs ([4391cbf](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4391cbfc021f0008279ee3cc511853012e98808d))


### Bug Fixes

* **gate:** judge persona duplicates by face and hair, never by clothing ([1da8c46](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1da8c46bcb98c2b878dfcadba72d7b51f57a5dfe))
* **persona:** look-alike showrooms opt out of a second persona; gate flags duplicates and never faults a viewpoint ([357d645](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/357d6456c037c6ca2aa11128582133b5be5e637d))
* **persona:** one persona per image — never two personas in one frame ([834bbee](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/834bbee77b3b720aa8e2b9f9619c3268c0ef6dd5))
* **persona:** scope the once-only rule to the sheet's person, allow restating identity text, drop stale strato list ([49f98a2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/49f98a20069d9f7f3b01a32d6f5ab9aa354420ac))
* **showroom:** drop unstated skin from domain-guard persona identities ([d3e9eda](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d3e9edaa826a4db3eb0b435220ee537fa0857efc))

## [3.1.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.0.1...v3.1.0) (2026-10-14)


### Features

* **prompt-window:** STRATO floating AI prompt design + rule + prompting animation ([d6198a5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d6198a5ddc550cf7a7deb478817794b777806811))

## [3.0.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v3.0.0...v3.0.1) (2026-10-09)


### Bug Fixes

* **small-format:** decide by context — product feature → cropped frame with feature storytelling, otherwise icon-story ([6c0d66e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6c0d66e7957494671bf919f3f0e2e430b7c1acb9))

## [3.0.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.22.0...v3.0.0) (2026-10-09)


### ⚠ BREAKING CHANGES

* **uds-wireframe:** low-fidelity demonstration skill — one frame + one real feature, drawn hero prompt, feature pop-out, placeholder bars; no KitInput

### Features

* **uds-interface:** high-fidelity skill — realistic content, layout patterns, interface anatomy, device screen, interaction motion ([cc38fce](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/cc38fced2446cc0db71487540bd08dffe0220fca))
* **uds-ui-core:** shared base skill — template, embeds, product-pop-out, frame colours, wide format (moved from uds-wireframe) ([91624e1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/91624e186b13556904b8d41d54013143ba3e1efe))
* **uds-wireframe:** AI prompts type into the kit's AI prompt bar (KitSearchInput ai) ([91188e7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/91188e7fa661513e5c6f84600cf30747b7c51163))
* **uds-wireframe:** low-fidelity demonstration skill — one frame + one real feature, drawn hero prompt, feature pop-out, placeholder bars; no KitInput ([f9ca3ba](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f9ca3bae8afafce979f2116e264e8bfc6374a7e9))
* **uds-wireframe:** PromptWindow is THE AI prompt template (in-flow placement, strato); compact density + spacing tokens ([f7f2af5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f7f2af504f29d2f926b478c7dcb5668c704e4f25))


### Bug Fixes

* **skills:** drawn fields use real input tokens; placeholder bars follow colorScheme ([22030e8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/22030e836acb986d4d626ef0c49ff3f1b0a9f261))
* **skills:** guard defects in shared rules (font name, AI accent hex, motion-scoped pointer) ([7cdc58f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7cdc58ff65f94af61f84316f0185323547ac83b2))
* **skills:** high fidelity draws contract-named overlays; formatted values via texts; &lt;= 512px wording ([43a94a8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/43a94a8103f9c7a133cc58967510ac9f8de7081d))
* **skills:** use the defined term for the AI selection colour; repoint connector-line ([49a4c15](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/49a4c15ee25a5366845646c3eb17f4bd0d505391))
* **skills:** wording fixes for fidelity directions (placeholder bars scope, form labels, cross-skill pointers) ([1f23432](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1f234321df4a14b1a9a143be557795324eb37744))
* **uds-asset-moderator:** illustration brief follows the FIDELITY budget, no exhaustive component/data lists ([cc3adc6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/cc3adc692beff3efeb8ee60292bc89ef6a785369))
* **uds-interface:** move client-app demo layer out of interface-anatomy; drop cross-skill rule-file pointers from uds-ui-core ([999bc96](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/999bc96d5513c917298160b5a05214d9b0fc2cd8))
* **uds-showroom:** aliases for the German / renamed product names consumers send ([5818588](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/58185887a0c5a34853b86aff0c30e2a0078051b0))
* **uds-wireframe:** AI prompts are KitPromptBar (UDS DomainSearchBar), not KitSearchInput ai ([4997389](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/49973897572bc120febe4b54ffb9ea712df016fe))
* **uds-wireframe:** PromptWindow is a floating AI window only; prompts inside an interface are KitInput + AI button ([0625269](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/06252690da98dac71b54016ffe37fb658956c907))
* **uds-wireframe:** remotion-template props table matches the schema (texts, transparent optional); Root.tsx is written, not pre-wired ([2c64db9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2c64db9a2c80d00e87777432f9e4336237b83c80))
* **uds-wireframe:** shorter density paragraph (net prompt size &lt;= 0) ([a2e7890](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a2e78905a442e5f0be465e3b268999b79aff04ff))
* **uds-wireframe:** shorter floating-card contents line (bundle size ceiling) ([a0b8f31](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a0b8f314665ce1d8d398d367cad7455661e1d233))
* **uds-wireframe:** tighten PromptWindow / density wording (net prompt size &lt;= 0); no brand literal in shared floating-card ([9721cb7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9721cb766a72538ee647fecf872fc7616e516f3e))
* **uds-wireframe:** tighten the KitPromptBar wording (net prompt size &lt;= 0) ([ac7367e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ac7367e4de67cd447f7adeab123fb1c0b8de8119))


### Code Refactoring

* **uds-wireframe:** density/spacing rule moves to agent-svc's non-negotiables (it was ignored here) ([027fa71](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/027fa71ae9fe3ed4c8198587a5e4990d45c87666))

## [2.22.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.21.1...v2.22.0) (2026-10-05)


### Features

* **uds-wireframe:** interface elements come from the frame-safe UDS kit (./kit) ([545a95e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/545a95e90ca05382e38165490e1dd2c0073c1ca6))

## [2.21.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.21.0...v2.21.1) (2026-09-30)


### Documentation

* **image:** record the improvement backlog ([a11bae7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a11bae7ef769dae612aeaf5cbef1a9f11210474c))

## [2.21.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.20.0...v2.21.0) (2026-09-24)


### Features

* **image:** brand vibes per spec, and one canonical candid-moment rule ([a40f1ff](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a40f1ffc8ba0252e493415efc7fa15319936bfd8))
* **image:** camera preset catalogs per image type ([37c4ae0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/37c4ae0e1b231a9d4f41498a5f9bce512d47ac9f))
* **image:** environment (PLACE) catalogs authored from the Figma references ([e9f6792](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e9f67929f3f61a69cfe7b27afe0fe694cdfdf149))
* **image:** promote scenario's screen-moment content to a device-focused type rule ([3012c5e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3012c5e34d97fafd2282f2dc3bda2eaea020e235))
* **image:** scenario -&gt; eligible lighting presets table ([9f3d493](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9f3d493efadc45f72474e1f1fc1e1e29a467c55e))
* **image:** shared lighting preset catalog ([7d3692e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7d3692ed7fac3ed3355948b5f2b495428f5d9367))
* **image:** two-axis precedence hierarchy and four-type detection rubric ([94bd009](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/94bd009d340b31714cb34bd3d4d63d3daf7963a3))
* **uds-image:** add shared-quality-gate rule for image-svc's vision gate ([8854bd9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8854bd91681d483b71fa961ea8be6cda5eae584d))
* **uds-image:** author treatment preset rule files (portrait/avatar/scenario/device-focused) ([3a8cf31](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3a8cf3192ce8686df3cdb93b9248c4df43a9bc33))
* **uds-image:** both reference-image roles become context, not TypeScript ([c8a040e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c8a040e7bcc18c4238b9d6cd788e02a77e607def))
* **uds-image:** daylight DIRECTION replaces the light-opening vocabulary ([c2c687f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c2c687f91465ca1660a6a2286f8e02c426f0c17e))
* **uds-image:** eight home-office rooms and a brightness dimension ([65287d0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/65287d06ccb5847803301ba17029666e76e4e4fb))
* **uds-image:** request-cue lexicon that gates the treatment menu ([63ec469](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/63ec469f2fd5ed46e08498bc39e407df10007efa))
* **uds-image:** tag light openings so environment can narrow lighting ([a1b452f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a1b452fff15b9a5e4ab6a35bc7a0a4fec8106175))
* **uds-image:** the # Task block and the shot-framing clauses become context ([4b682af](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4b682afa140a2f5a9bde8b2ea893a68be7ba288b))
* **uds-image:** the grounding rule becomes context, not TypeScript ([c2c6b90](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c2c6b905eb32b27ff72c3ce0b86d13e3420b97f4))
* **uds-image:** the grounding-disabled override becomes context, not TypeScript ([667b44b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/667b44b41111d3e20356948b5b94a85e125d7b11))
* **uds-image:** the persona/no-persona framing becomes context, not TypeScript ([a636056](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a636056bcf9a0171e520de14e2c93ce1a33823af))
* **uds-image:** the photographic-treatment INSTRUCTION becomes context ([2f0c3ae](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2f0c3ae1c1db8d91e1bd7f22de5128882f08b806))
* **uds-image:** the pinned-image-type block becomes context, not TypeScript ([6e1a796](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6e1a796bf79e6cc2efdbe461b2be0e7b4dffec44))


### Bug Fixes

* **asset-moderator:** drop the second (physical-anchor) landscape-safety bullet ([e2326b9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e2326b9f414bb7f9c1827fc2397e9d89ad7b1412))
* **asset-moderator:** planner stops authoring camera and lighting ([3dab24f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3dab24f119e1bac1244be5fdb97c0339f426e238))
* **craft:** make persona vs feature precedence field-explicit ([e16fcee](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e16fcee68cddde2f8573e1ad8af42a56435dc58f))
* **evals:** re-point uds-image evals.json at shared-image-type-portrait ([e2e1004](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e2e100444815a409bd491e6d624a1fb86ba9c5a1))
* **guards:** accept both knob spellings, and revive the check the rename killed ([6c289b3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6c289b368f83a666ba16a65da72f1e022e17ed84))
* **guards:** assert the comment-strip PROPERTY, not one spelling of it ([d24d025](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d24d02507230e1812da195a436db850c8a62ab96))
* **image:** pad lighting-by-scenario cells for curation slack, differentiate evening/night ([0cf2dff](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0cf2dff2bd41d86dc7db3c00a1cc4c1d3ada9c83))
* **image:** restore device anchor dropped from over-shoulder-eye-level ([8153457](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/815345731a6d2cbd820d92841a9f90ed79e74dcb))
* **image:** scope the cropped/blurred-person bullet to patterns A-C ([592b4da](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/592b4daf9341d36a2fc487f7fff507f2cbc12193))
* **imagine:** repoint the stale image-type-*.md glob at shared-image-type-*.md ([04a2a13](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/04a2a134b58b09bb9f4e94183456664fcb528b6a))
* **uds-image:** an object keyed in BOTH tables fires about twice as often ([41b14f4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/41b14f44ac4a7a11b199a7f87ff79409870d8881))
* **uds-image:** correct workspace catalog header claim, fixture rule, dead-id scope ([5a7d56d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5a7d56d95e85ecfc8286176e4dc8f94bc32e5f24))
* **uds-image:** delete the lighting-example conflict from the IONOS brand rule ([321e8a6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/321e8a64c99688bd2e849f0c986eb07d79b4185e))
* **uds-image:** drop input-hardware wording, merge lighting/treatment precedence into one hierarchy ([f1f0f46](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f1f0f4603ce9e03f75787ac57519de1777ce2c59))
* **uds-image:** drop the last positive "even" from ionos lighting examples ([a8bd4f2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a8bd4f2bde066f0bcf6a6503cc2e0aaf132404be))
* **uds-image:** extract the image-type detection rubric into its own rule ([95491fc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/95491fcf405b1d894075c6bf8fb3900a7da0f43d))
* **uds-image:** fix round 1 — avatar C3 relapse, the real bokeh homogeniser, stale refs ([39bf8f5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/39bf8f58329da8892c2c084147882a42ed65919b))
* **uds-image:** give IONOS a negative baseline, and stop restating the scenario table ([5ca71f5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5ca71f5a83ee03d6b66b717b515b54ed6e0b069b))
* **uds-image:** give the C3 lighting pointer a fallback default ([ebafcb1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ebafcb1f8dc3503468498270ba83da4612c84fa5))
* **uds-image:** keep every home-office day cell resolvable for the sealed room ([41383dd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/41383dd6d4261ec1880cdc44728cf98651bbead5))
* **uds-image:** remove the last copy-ready sentence templates and prop lists ([545d42f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/545d42f7d8ef880b7efa736f80aa1da19af53f30))
* **uds-image:** rename image-type rules reachable, clean before they go live ([3b35bb8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3b35bb85d9a25f5dc5f2ec0b12396d3ef8eb73f2))
* **uds-image:** resolve C3/C5/C7 intra-skill contradictions ([d5c5583](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d5c5583b238272ddcb5b465e568b9397b4cc8dac))
* **uds-image:** retire the skylight entries no authored room can supply ([f9c0dba](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f9c0dba95fb70f6d9bf3cd2a3542d20b7f3c6be0))
* **uds-image:** state the no-match prop rule positively, and record that it does not bind ([5f82f27](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5f82f277ca19e935506e4dc89b01a3f89ce2f35d))
* **uds-image:** the brand grade bias is stated INSIDE its no-injected-line condition ([1e3e0a1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1e3e0a1a34d1ec1b0c0850b0c01b804bcf971724))
* **uds-image:** the condition reference PROHIBITS the appearance it owns ([a22726c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a22726c431c7b7a60a7165c0a242fdbbf3509cd2))
* **uds-image:** the desk-nook room emitted a hand prop on every run ([df84ffc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/df84ffc4c22c3759fd7e74ec1c9f9fc05076404e))
* **uds-image:** the ionos grade mandate the de-banning pass missed ([91f3968](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/91f3968e58d53e78f50d50335b9236214097a53a))
* **uds-image:** the negative baselines still vetoed the light the line now owns ([4869127](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/486912738bc7016f49f99a302e22060039b6d27e))


### Documentation

* **image:** drop the three pointers to the no-longer-inlined storytelling rule ([6a68205](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6a68205c13cfbc15deac9ed05d4c4845dd46c2e0))
* record how to run the minimal-conflict guard, and that it is not in CI ([d0fe6e0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d0fe6e05ac95e9ffa81921c130e8c62a56305a6b))
* **skills:** fix two pointers the taxonomy change left wrong ([e091d0f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e091d0f503af1c40bc5702a774e23e27c13a0d88))
* **uds-image:** mark the storytelling rule superseded so nobody re-injects it ([d845fd4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d845fd4fab00804fba55a305a7a41847d2d39220))


### Miscellaneous

* **image:** delete the fused treatment files and the retired scenario type rule ([9d8644e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9d8644e5be097ed0ed1d5906551d54d27370b93f))


### Code Refactoring

* **uds-image:** brand tone becomes a bias, not a veto over the light ([fdeb189](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fdeb189a7dea28d196269857910a3f3cee54b47d))
* **uds-image:** props come from place x who, in one canonical table ([b4a3da0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b4a3da0812f1ff41293d181910cdcec3468e9833))
* **uds-image:** SKILL.md's prop sentence becomes a pointer ([6200fae](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/6200faec58919767c56147f7214644460ec78f75))

## [2.20.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.19.0...v2.20.0) (2026-08-19)


### Features

* **templates:** make PromptWindow real glass (E6) ([5293adc](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5293adcf0e910047e457726881c146b790997532))
* **templates:** PromptWindow prompt-full card with content-derived height ([02a06ef](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/02a06ef700f8f4ec9536c29a3e2cb10268e8bae3))
* **templates:** PromptWindow prompt-simple pill with closed geometry ([5522405](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/55224053894d5a3a0267d3d5ccb5a9e03a05ce72))
* **templates:** put the floating prompt window on --surface-base (E4) ([7abdc9f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7abdc9fdfb3dc1ae6ceec44a79ebbbe985d9ea22))
* **templates:** scaffold templates/ toolchain + IONOS PromptWindow brand values ([bc497c5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bc497c599fd09af4ccf406da0ef44fd85917256c))
* **templates:** system-iconset icon layer with the AI gradient-fill rule ([2eb52a1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2eb52a1f3e98d7451637a4f67abef72239f5db0b))


### Bug Fixes

* **gitignore:** add package-lock.json rule to prevent templates/ lockfile from shipping ([3ae21c0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3ae21c08f42b32f0d9c05d5f3e52793f31fa1be1))
* **templates:** add @types/node so tsc resolves node:fs / node:module ([51c97c0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/51c97c09bddcaabaa26651ad398c229b9a14cf5c))
* **templates:** drop row-reverse workaround, assert wiring not paint ([9d96c80](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9d96c804b52e99d365fc6085f0869908c3512817))
* **templates:** give PromptWindow its own z-order (E1) ([7cb8918](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7cb89181354c0a2dc3d5801cb2a48a1fc5a54394))
* **templates:** make padding-ratio arithmetic real, cover the send-glyph colour ([b6668a6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b6668a68503005de5083bb0a801f96063f1afe2a))
* **templates:** make the prompt window bundleable by Remotion (C1, I1, minor) ([28e5c23](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/28e5c23627d5ae27bba4480724ce2a7b430122e7))
* **templates:** resolve PromptWindow's insets in px, not CSS percentages (E3) ([68a4e5b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/68a4e5be3117c548b550d5a70ce687ffa7dd37a5))
* **templates:** type the paint-mode ReactElement casts instead of bare ReactElement ([42408ec](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/42408ec50803078e3916b372e09578d298308e42))
* **wireframe:** make the fallback brand-file pointer an example, not the authority ([0ee65d9](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0ee65d9e6eb5d19c577ccd46c590800cfc282ed5))
* **wireframe:** restore brand-source pointer for the prompt-window fallback ([c85e2d6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c85e2d6d5d71262c96cac4937f7dc99bdbdeed15))


### Documentation

* **wireframe:** point the designed prompt window at the template ([d2a7c4e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d2a7c4e76fb12917f8c214c8d29d60fc00933030))

## [2.19.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.18.0...v2.19.0) (2026-08-17)


### Features

* **planner:** substitute real brand product icons for invented concept geometry ([056034a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/056034af83b5b4d581416031f9e6972bba943a75))


### Bug Fixes

* **icons:** close review findings on the brand-icon-slot rules ([8c3e294](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8c3e294b9d1326f34d51974a855a19787a994687))
* **icons:** recipe-only icon rule — canonical import form, names come from the generated index ([06f5491](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/06f54915eb6b87f52cbde73f4116ff6e8bf2cb81))
* **icons:** repair the camelCase confusion table and forbidden Remotion icon recipe ([2f24cfb](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2f24cfb64d9271e11266510cacaebc50d914f6d1))
* **icons:** replace the unbuildable .svg brandmark recipe, drop the system-icon hedge, widen the dist anti-pattern ([0ef22a1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0ef22a156f8438563982ae785449e213f78f265d))
* **icons:** resolve a brief-named product-icon concept; keep the request out of imageBrief ([48ea1d7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/48ea1d70058724ecc5c0022b240612fddfcb91d3))
* **icons:** retract the system-only icon ban; state the two-tier split inline ([8309da7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8309da7a4714f13904ba046133e5566c4254d7f0))
* **planner:** scope product-icon substitution's brand claim to the four with an icon library ([aa3b872](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/aa3b872bd4a2d85080b9f1c7fe710f111e2cb8cf))

## [2.18.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.17.0...v2.18.0) (2026-08-13)


### Features

* **wireframe:** add the wide-format composition rule ([c38de66](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c38de665ae5224bffca4878b017c575b8d9ddf4c))
* **wireframe:** give codegen a measured AI prompt-window template ([07d2de5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/07d2de55deece1e83ff3a4f9e17174d6a1c73e53))
* **wireframe:** give inline-asset its own placement rule and register it in the planner's skill ([fde24cf](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fde24cfe22246586a4fcefdecdcc0feeea555543))


### Bug Fixes

* **wireframe:** stop the wide rule contradicting the full-bleed rules ([c2b0ed6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c2b0ed6285ad571665a922c70c0bedf2f8a6aefa))

## [2.17.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.16.0...v2.17.0) (2026-07-31)


### Features

* **wireframe:** make the canvas background showroom-category conditional ([ed3b5f4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ed3b5f462aaf28907126c2a41b67922aceb56b54))
* **wireframe:** require explicit frame separation from the canvas ([aff7453](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/aff7453de9cf92a9e9824872c692f2fea6cbf42d))
* **wireframe:** retier interface chrome and adopt semantic tokens ([a01744c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a01744c4695df3188fa3dec405f777c1490c162c))


### Bug Fixes

* **wireframe:** correct the frame-separation cross-reference name and direction ([323b753](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/323b753ef6ae19e70605122b51a3a77c79878b2d))
* **wireframe:** make the right panel a shell rail and spell out badge-text tokens ([87886d5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/87886d55954552850e4c8e45126fdaf5ec5ea572))
* **wireframe:** scope the canvas-gradient exception and de-orphan the surface-theme bullets ([60e6db7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/60e6db733deb6585f83005ff59a178c27c74beb4))
* **wireframe:** tokenize the shared canvas gradient (shared files stay brand-hex-free) ([bfad505](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bfad505801e6d0f1d880284f212385107974bab5))

## [2.16.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.15.1...v2.16.0) (2026-07-30)


### Features

* **highlight:** teach all three contract states, not one archetype ([3695dbf](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3695dbfd0c5d93224d38d5a73cc70266b4dcb464))


### Bug Fixes

* **badges rule:** inner safe area + scale-as-maximum, code-drawn shadow (never in the asset) ([d03ff06](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d03ff06ff5e63cfd2cc0150d3d3fa1ad757fb871))
* **badges rule:** transcribe literal percentages, drop shadow, compute fontSize in px ([103334a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/103334aa54978d924287be619d30ad2510fc0a02))
* **badges:** render the numeral-currency gap as a thin 0.20em gap ([12e4973](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/12e497336583be37f9eacedd5095bc0c2b8d8eb2))
* **badges:** sales plate side padding 8%-&gt;3%, add nowrap-and-shrink contract ([172962a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/172962a3c8225ebb404d4b299bdc67e0a922a730))
* **uds-wireframe:** move badge rule to ionos/ scope; fix invalid CSS + fake token (Findings 1b/2/3) ([732c48d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/732c48d3d95216a97e7e8e74dcaa7892dc8765f3))


### Documentation

* **uds-wireframe:** product-pop-out badge layer; sales badge joins the margin exception ([3e75cf5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3e75cf596e28ca9f0c203260221a60ed28c86dce))

## [2.15.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.15.0...v2.15.1) (2026-07-27)


### Bug Fixes

* **uds-wireframe:** scope small-format/screen-content rules so they stop leaking into every bundle ([8089d29](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8089d295f4ece9e84ea26e7bbc2d9a7935c7b81e))


### Documentation

* **uds-wireframe:** repoint two connector-line references that no longer resolve ([99f9a0a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/99f9a0af020b9a92f60f8f685d947dbc89df62bc))
* **uds-wireframe:** split the pop-out rule into a folder; character renders at native aspect ([aa15332](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/aa153325b0223083f3955a60e11e9aa39ed6e215))
* **uds-wireframe:** stop teaching a root overflow:hidden for the pop-out character ([4fe6059](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4fe605978f5761992eb5a0b7490c9415a330822a))
* **uds-wireframe:** teach the literal staticFile slug so the character gate can see it ([caf4d0c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/caf4d0ca7fa3faf0732d0a5d1808a0bf8e853449))

## [2.15.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.14.1...v2.15.0) (2026-07-24)


### Features

* **wireframe:** flexible highlight element anchored bottom-left, off the frame ([1a095c1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1a095c17f15dcbf529e9f5472dbd951fc284088b))
* **wireframe:** product-pop-out character grounded + lower body behind cards (hide cutout), face-safe kept ([edbe9e2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/edbe9e2d0be2443d8572ca90a4b4d3f84e12d7ea))
* **wireframe:** product-pop-out consumes fixed scaffold; character in front + face-safe ([717e9b5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/717e9b55bfd015653353f11c18a6ab5b42974446))


### Bug Fixes

* **ai-features:** AI badges must use the gradient, never a flat purple fill ([40c3f13](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/40c3f13b29fbd08c2c2e50a8f8913c40a9f77272))
* **wireframe:** correct occlusion direction (character tucks behind cards) + align card wording ([253d9ca](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/253d9cafc246ea3506ebb1ace19b3662dc184ef4))
* **wireframe:** highlight entrance flies in from the left to match bottom-left placement ([07fd35e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/07fd35e5ae868947fcd054260b791ae56b80300b))
* **wireframe:** keep brand hex out of shared frame-anatomy; reference brand color rule for the dark fallback ([c863ca4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c863ca44783508ed0b1176d4c9c1a49567dcc121))
* **wireframe:** mandate opaque interface base plate for transparent-root composites ([a95e962](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a95e9627a9bef866d9a8d16bae5f34c8b2c8b7f2))
* **wireframe:** opaque hex-fallback on the highlight surface + name outer-plate scheme hex ([0736ae6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0736ae6bf6f7f55ebe3536a0591f7735a82f0e8c))

## [2.14.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.14.0...v2.14.1) (2026-07-23)


### Bug Fixes

* **wireframe:** channel small-format AI gradient to a BADGE (not motif/chrome); surface-theme allows badge ([1c22f8f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1c22f8f2ec239933895e272782663338dcd6c97a))
* **wireframe:** small-format AI features apply the brand gradient to the motif (no CTA at this scale) ([a73273f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a73273f712b11dcf94d8785d4711c8a46145a173))
* **wireframe:** spec the AI badge size (~24-32px accent, not hero) ([7bb242e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7bb242ec2f6bdb04cd1ed545a4e05b4ad00bcfd0))

## [2.14.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.13.2...v2.14.0) (2026-07-23)


### Features

* **skills:** forbid marketing heading/subheading in generated assets (host renders it) ([c92387e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c92387e7ca91f891f124312e3f2ba2b2d2441105))
* **uds-wireframe:** add shared screen-content bare-interface render rule (Phase 2b) ([321944f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/321944f7b3bcd125533a466691d5c571b3cbf7ef))
* **uds-wireframe:** bind embedded interface base theme to colorScheme (Phase 2c) ([fc1e660](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fc1e66033f41d37daa3213753fbe7d6c168581cb))
* **uds-wireframe:** scope tags — decorative-mode + animation rules excluded from still composites (Phase 2a) ([f74e7b5](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f74e7b56c39d871067fdd123b792c87265dde6e2))


### Bug Fixes

* **rules:** highlight-card opaque token (C4) + AI base-surface defers to colorScheme (Phase 1) ([b28cc7c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b28cc7c51db383f4600f873f4ef23112df4e4c01))
* **rules:** purge 'render a headline' instructions; message region = negative space (C2, Phase 1) ([4126307](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4126307111f4674d9082d9a5c808a00ebfe5e9bd))
* **style-guide:** correct brand-font table + surface authoritative brand-overview (Phase 1) ([31f8a9e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/31f8a9e340ae3eb1fff0db6babf252498f16be07))
* **uds-wireframe:** drop card backdropFilter from embed code sample to match opaque canonical (Phase 3b W2 review) ([c984d37](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c984d37a4cf630c8434df4b2c1276bff2d20183b))
* **uds-wireframe:** hardcode AI-gradient hex in ai-animations Remotion template with token-name comment (Phase 3b W1 review) ([d94e1f8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d94e1f8532d6ece952234937eddd7b4c455e9801))
* **uds-wireframe:** panel glass→surface wording in embed-color-harmony (Phase 3c / 3b Minor) ([33e56c8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/33e56c8bc07ac50067c400e2fcaab1a8da3059c5))
* **uds-wireframe:** reconcile embed-file card chrome to canonical opaque-not-glass rule (Phase 3b W2 review) ([7e29fa3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7e29fa3962946e0798ec75f9c2941270993f8f4a))
* **uds-wireframe:** remove IONOS brand values from shared frame geometry (Phase 3a review) ([1cf5e91](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1cf5e91eebfb751ee38030c34e205435b37551b7))
* **uds-wireframe:** remove IONOS font-name from shared decorative primitive (Phase 3b W4) ([9d6f44e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9d6f44e9b2047606ae2e053c45f78b00ffe8ce1a))
* **uds-wireframe:** remove literal brand-string leak from shared decorative primitives (Phase 3a review) ([b58430d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b58430d2d9d5f9f1f64597eebf607422dec10aef))
* **uds-wireframe:** tokenize residual IONOS hex in shared embed geometry (Phase 3a) ([a166675](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a1666751dd7f507952bc94c8a6875b609f14e828))
* **wireframe:** product-frame shell derives from colorScheme; dark navy gated, not default (C1, Phase 1) ([d17e8a6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d17e8a659351c52ddc2a95b4f52fac88c63cdee2))
* **wireframe:** replace broken Figma /-path CSS tokens with valid tokens/hex (C3, Phase 1) ([3e91c2f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3e91c2fc2e13a1010a89914465ac33cd4a17ad6b))
* **wireframe:** reword composition placeholder-content examples — functional labels, not marketing headline (C2 follow-up) ([817480f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/817480fbe7adadbdebdb14df6454f46985a26342))
* **wireframe:** reword floating-card/background-full card slots — no marketing headline (C2 follow-up) ([17f44ac](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/17f44ac0ead711d4b0dcb2c9f639996bc0ff9212))


### Code Refactoring

* **uds-wireframe:** AI-gradient/palette hex → tokens + SoT pointers in ionos rules (Phase 3b W1) ([ee093b4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ee093b4a923eb929f6bb90733e377a7709c928b9))
* **uds-wireframe:** dedup floating-card chrome to shared/floating-card.md + fix shared→ionos pointer (Phase 3b W2) ([5288c8f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5288c8f29b6325e8f56ea3ab3971cdedfd0b8ac9))
* **uds-wireframe:** dedup text-stability prose to remotion shared-motion-text.md (Phase 3b W3) ([4978042](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/497804276462276b3bbbd639b53b653bc3482fbb))
* **uds-wireframe:** migrate rules to rules/shared + rules/ionos folders (Phase 2b) ([43a9489](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/43a948955f1bf23a550393bb5c4b2ef03d9f297a))
* **uds-wireframe:** prune codegen-dead HTML-preview/variant-switcher/localhost content (Phase 3c) ([390867e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/390867e99b383ac5e445981f2f283a07a19dcdb1))
* **uds-wireframe:** split decorative-mode primitives into shared/ (Phase 3a) ([3c9668d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3c9668d19ed941ec7586e39b6122a05742aa9a2d))
* **uds-wireframe:** split embed-contract into per-style scope-tagged files (Phase 3a) ([69e9bce](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/69e9bcee993692c8f87b0d43a1f50535f862dde0))
* **uds-wireframe:** split product-frame into ionos color values + shared frame geometry (Phase 3a IONOS-lock) ([237b5a7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/237b5a70e01e26ba41a899f7953b56d14f1459e0))

## [2.13.2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.13.1...v2.13.2) (2026-07-21)


### Bug Fixes

* **uds-wireframe:** drop fabricated var(--color-ai-generating-accent); use concrete accent + pointer ([9052978](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/90529788c9d962061aa10cf02170878d4abecca3))


### Documentation

* **asset-moderator:** delete obsolete center-crop rules; align feature-length budget ([5ce76bd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5ce76bdb3a7bd53e488c54523cc3e1d1398f7a34))
* **asset-moderator:** purge remaining center-crop guidance + align feature-length in sibling rules ([1a7d253](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1a7d2537e19fac865b2bbaf6f1880a6afb83665b))
* **uds-image:** defer photoreal colour temperature to the brand rules (fix warm/cool contradiction) ([24513a3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/24513a356e8ab19283c8ebbd00508dc6fcc4d7d2))
* **uds-image:** ethnicity rule uses explicit Market field first, prose fallback ([07703ff](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/07703ffcf50f45002af7121adc0f44f08ec6897a))
* **uds-image:** forbid abstract UI overlays/AI marks in photoreal scenes ([4c72732](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4c72732fd8fd8fe665d5bf8668936ff0b0fc62e9))
* **uds-wireframe:** neutralize brand-coupled prose in shared contract; drop stale gradient hex annotation ([f796ebf](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f796ebf0e4c285d8aedebb0886770ef6778de0da))
* **uds-wireframe:** shared embed-contract (all brands) + author product-pop-out/device-mockup composite styles ([b706c0a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b706c0a1e53a8c68a10b0d183aa8bf416d467294))

## [2.13.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.13.0...v2.13.1) (2026-07-17)


### Bug Fixes

* **imagine:** align /imagine with the moderator's unified references[] contract ([fd89066](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fd8906631c874ca33d58d5501a332205dd879907))

## [2.13.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.12.1...v2.13.0) (2026-07-16)


### Features

* **moderator:** parse structured component briefs, never echo copy into assets ([bb11327](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bb11327662755901baf576a37e892bc24da58304))
* **moderator:** wire brief-parsing rule into SKILL + enrichment hook-ins ([9d5d878](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9d5d8785e9e63da907f29b3d2f9a725130fa0c73))


### Bug Fixes

* **moderator:** reconcile no-echo rule with reframe + hybrid-headline contracts ([00e7119](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/00e711978c987b1e35693caf8eee0d4c2cd09d1e))

## [2.12.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.12.0...v2.12.1) (2026-07-14)


### Bug Fixes

* **imagine:** human-interactive rules use the direct public-cloud moderator API ([957dfe2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/957dfe2ac1d7dc97d4bfdadae5c084b4bb574ebb))

## [2.12.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.11.0...v2.12.0) (2026-07-10)


### Features

* **imagine:** default token to ~/.claude/settings.json env + setup script ([b44903a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b44903ad6a1c65e194d5ad6e9e22d1b2634ea4a6))

## [2.11.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.10.0...v2.11.0) (2026-07-10)


### Features

* **imagine:** default MODERATOR_BASE to the HTTPS sslip.io endpoint ([b896c3c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/b896c3c9ff6157cf54f6710a2ba0dac367e0c0d2))
* **imagine:** submit/rerender/poll direct to moderator with a bearer key ([ac473a3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ac473a3d3200d380bd3406ee69ad152fdf8450a0))

## [2.10.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.9.0...v2.10.0) (2026-07-09)


### Features

* **imagine:** make Figma role handling explicit and consistent with the moderator ([9ec917c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9ec917cf9df50af7020728e0097a2281d50a7079))
* **imagine:** make Figma role handling explicit and consistent with the moderator ([4c655d8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4c655d808128c4e0bc28c3e7ca74f71e1f4465af))

## [2.9.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.8.0...v2.9.0) (2026-07-08)


### Features

* **imagine:** emit ordered figmaReferences for multiple Figma links ([339d468](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/339d4685136d19aa4559d2705504517f1cc2362b))
* **remotion-skill:** camera-move correctness rule (zoom + pan) ([07b8460](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/07b8460a4aecad2f6b4270ed6dfc5c6133cfb01b))


### Documentation

* **imagine:** surface the moderator's figmaUrl reference field ([1b3bd0b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1b3bd0b2f4c6bde1f1f86a30bae022ccba937612))
* **imagine:** surface the moderator's figmaUrl reference field ([4b664e7](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/4b664e74e07c5f52848e56a05e5b5e6fd67e041c))

## [2.8.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.7.0...v2.8.0) (2026-07-08)


### Features

* **imagine:** submit/rerender via token-free n8n ingress webhooks ([de6b561](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/de6b561cc7b74fdc7458d1b17fe88a07a90197ff))
* **imagine:** submit/rerender via token-free n8n ingress webhooks ([2cd711a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2cd711a85db17838f553c9b751adcdd14efc5439))


### Bug Fixes

* **imagine:** repoint external/VPN path to the moderator directly (n8n removed) ([f58af97](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f58af976d9a38815b1b2f70baf4fc66210162c7c))

## [2.7.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.6.0...v2.7.0) (2026-07-06)


### Features

* **showroom:** alias MyWebsite → ai-website-builder ([7b64188](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7b64188876dab3255ea73f8653f37b7d947d0a7f))


### Bug Fixes

* **uds-wireframe:** backdrop never darkened (no scrim/overlay; text-shadow or local panel only) + backdrop always static (no zoom/fade/pan/parallax; only floating UI animates) ([d80d2c6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d80d2c64425828ef5eb44c6f7e16801bac87b0f3))

## [2.6.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.5.2...v2.6.0) (2026-07-01)


### Features

* **uds-showroom:** catalog frontmatter (displayName/category/aiTier/aliases) ([cf1cdc3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/cf1cdc367f49e52be5d163d2e4a43e46c8df9681))
* **uds-showroom:** seed ionos catalog — 16 AI personas + non-AI stubs ([43d164b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/43d164b49cfdf9399132166c787001ce81c49e6b))

## [2.5.2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.5.1...v2.5.2) (2026-07-01)


### Bug Fixes

* **module:** add module field in imagine payload ([0f017ea](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0f017ead51b58199d5c9530c104033449f8577e1))

## [2.5.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.5.0...v2.5.1) (2026-07-01)


### Bug Fixes

* **imagine:** retire job polling via n8n broker ([9b5d85d](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9b5d85d5b69df65bd9213bff7736ec6dd0bf8b4e))

## [2.5.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.4.1...v2.5.0) (2026-06-29)


### Features

* **skills:** character-appearance reasoning + image-type & brand-style refinements ([50a67cd](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/50a67cdc919d4edec2df70d9013dbc6d2539544f))
* **uds-asset-moderator:** reframe mis-scoped low-info requests into content cards ([1da6b7c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1da6b7c86c86c0917507fdbee5517a1783d4d986))
* **uds-showroom:** persona skill + ionos/ai-app-builder DJ persona ([7211ac4](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7211ac4983b974a391aad3d4c5b1c617d85ed2f5))


### Bug Fixes

* **image-skills:** retire obsolete crop-safety rules (center-crop removed in image-svc) ([2b6c844](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2b6c8448336e027c11af411f56c5265a855502a4))

## [2.4.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.4.0...v2.4.1) (2026-06-24)


### Miscellaneous

* **image:** audit image skills, setup the clear image types and remove the contradicts rules ([5ca9c7f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5ca9c7fa72acbd5c6a23b9b8a1d2204057ce1862))

## [2.4.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.3.0...v2.4.0) (2026-06-24)


### Features

* **asset-moderator:** rubric — illustration intent defaults to still, animation needs a quoted motion cue ([9d171e2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9d171e2376244f10c142fc445dd82332420a4fab))
* **imagine:** add composition-pattern inference step to human-interactive flow ([55373a8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/55373a874d628e41ae3e68114a089471c79dedf7))
* **imagine:** dedicated still-or-animated round + what-motion follow-up ([176df7a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/176df7abb6676f0882a8ffccede1baeb9eed9091))
* **moderator:** encode composition pattern name in illustration feature text ([ffd31c3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ffd31c3c10868eab04330d3f688ad5d2e2941bfd))
* **uds-asset-moderator:** preserve explicit device-frame intent in enrichment ([5432279](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5432279a48b73142df918b11bb85d8f109cad578))
* **wireframe:** add connector-line pattern + consolidate panel chrome rules ([73077b6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/73077b6d2aa67bf0ab3aa756bad1e3329e731878))


### Bug Fixes

* **imagine:** correct indentation and blank-line in composition-pattern block ([a5fe0a3](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/a5fe0a35d154433f187262b301ca67b93ef7d546))
* **imagine:** harden brief format check for lower model like haiku ([35f80a8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/35f80a87bdfdafbfbf5fd8724b7cd8f9ccc25231))
* **remotion-best-practices:** zero-width typing cursor to stop trailing-word reflow ([1c66a0e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1c66a0e5e3dbbeadd25d2424e019aaa38c679b7f))
* **skills:** resolve AI-template/affordance rule conflicts (per IONOS-team decisions) ([8d542ee](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8d542eeb6c6b3181617ce83782fa533ed48b5427))
* **wireframe:** add image-backdrop and small-format to rules index + pattern routing ([735f73a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/735f73afb739a4c3ec45740926bca2caf6353bcb))
* **wireframe:** align AIFloatingHighlight shadow to 0.35 (matches product-frame.md) ([bd0a957](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bd0a957abf3a4579ad263c0a87f916a1537f01ec))


### Documentation

* **imagine:** ask still-or-animated before the loop follow-up (match human-interactive order) ([f4b0705](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f4b07050105d641190f5137dbfa10ce33d8f2757))
* **skills:** document the floating-card embed style (Figma 82:202 / 162:306) ([70378a1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/70378a17989a204090fac2cc720b165e031949ea))

## [2.3.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.2.1...v2.3.0) (2026-06-17)


### Features

* **imagine:** graceful sandbox handoff + accept pasted briefs ([e3713c8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e3713c8a34b70429865c8bf001b1c97325eaa0c8))
* **imagine:** post-result multi-language re-render flow ([932cb52](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/932cb52d7879adf4e68c3083e1f72bf8f90e2b1d))
* **imagine:** proactive 3-way post-process menu; images regenerate (no re-render) ([054f7f2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/054f7f2e571394e6f07d9506fcb7b598d99b6d76))


### Bug Fixes

* **imagine:** wire moderation-principles rule, correct durationSec range, complete brief assembly ([9693c32](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/9693c32aff1e6326bc173a133260deeeeb5507fd))

## [2.2.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.2.0...v2.2.1) (2026-06-17)


### Bug Fixes

* **imagine:** submit flat UnifiedBrief to imagine-trigger (no payload wrapper); add local/cowork run guard ([af0fd14](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/af0fd14780b8de78882143791394dd56a2ec2aa0))

## [2.2.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.1.0...v2.2.0) (2026-06-17)


### Features

* **imagine:** token-free external path via unauthenticated imagine-* bridge ([0770e4a](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0770e4ac627c51b9643d64538be01bee4be9a7f0))


### Documentation

* **imagine:** align human-interactive submit notes with token-free bridge ([2008ef6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/2008ef6b4ac57f13d2af18c620833b397b614754))

## [2.1.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.0.2...v2.1.0) (2026-06-16)


### Features

* **imagine:** external API submission via n8n moderator-trigger + first-time setup guide ([fc29df0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/fc29df01880775cbcfdaece3fe95146b17c81062))

## [2.0.2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.0.1...v2.0.2) (2026-06-16)


### Documentation

* **skills:** image-generation look refinements + module-specific generation bias ([003244b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/003244be904abb568d04ee0b679dd76b8d1ae818))
* **skills:** refine /imagine prompt layer + image-generation guidance ([1dd7a1f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/1dd7a1f820bbadf0264a863e45a0cce9a86e78e0))

## [2.0.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v2.0.0...v2.0.1) (2026-06-15)


### Documentation

* **skills:** pending skill working-tree edits ([79820ab](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/79820ab55abc5fb9b710b6292a06101d38ada81e))
* **skills:** text-stability, color-token, and small-format guidance hardening ([62a9012](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/62a9012f9a6946c484bc19ec428ac27dd080b30a))

## [2.0.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.9.0...v2.0.0) (2026-06-12)


### ⚠ BREAKING CHANGES

* **skills:** image-backdrop hybrid composition — pointer + full-bleed styles replace screen embed

### Features

* **imagine:** human interactive layer for prompt engineering ([3dc9129](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3dc91293e8f5b4a2c937d447daf313219639b954))
* **skills:** color-harmony supervision — backdrop rule derives root gradient from measured imagery tones ([3ead27b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3ead27b5162e807cf1f7fb4eafda0ecc8c8fa2c1))
* **skills:** dimension-aware hybrid styles — interface-asset, backdrop crop + Ken Burns motion ([d43efe1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d43efe10714defddb5fb414b87e786e082e75d58))
* **skills:** image-backdrop hybrid composition — pointer + full-bleed styles replace screen embed ([dc13f3f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/dc13f3f541d68224f986dac86788f75da14dc794))
* **skills:** punch-through screen embed + floating-panel style for hybrid ([8024a88](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8024a883193992e026a4ef78903ffb188a4e98f1))
* **uds-wireframe:** one-frame rule — scene wrapper carries imagery + in-frame typography through backdrop motion; annotations draw in after settle ([c65264b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c65264ba94d9df722095934d68c2270439c85768))
* **uds-wireframe:** purposed backdrop motion — highlight zoom (transformOrigin-tied), entrance fade+move, interaction response; idle Ken Burns banned ([460947e](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/460947e21e7f51f566d1ab0966bc985a90b3747d))


### Bug Fixes

* **uds-wireframe:** backdrop connector is always axis-aligned — div-based flat runs or L-elbow, slanted lines disallowed ([7425020](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/7425020d1766f37385201e703ca436595d1aee11))
* **uds-wireframe:** strict-TS-safe quadToMatrix3d — 4-tuple param survives noUncheckedIndexedAccess gate ([0e177c2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/0e177c299e0e3b66c3ba8eb4553d2ad38aef7a16))

## [1.9.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.8.0...v1.9.0) (2026-06-11)


### Features

* **illustration:** improve illustration skills ([bf4504f](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/bf4504ff14cd6c95ebad618f4cae6dedb6a01568))
* **illustration:** improve illustration skills ([d1a0002](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/d1a00024f01451d25dea196c20a14b59f6ef5b3f))
* uds-asset-moderator skill — mode rubric, shared context, hybrid decomposition ([3996ec8](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/3996ec8946d3388b8c5b5ce935a71c4e90113e99))
* **uds-image:** human-focused image types — face-visibility priority ladder, type rules, diversity + environment guidance, evals ([f7a4a8b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/f7a4a8b6f1b3a2ad043c2e25f7f94e996e08418f))
* **uds-wireframe:** rule for embedding animated UI into a generated image's screen quad ([e95b7df](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e95b7df560c9b34a3a62caf046dba1fd38aa8eb7))

## [1.8.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.7.1...v1.8.0) (2026-06-10)


### Features

* **uds-image:** brand-aware image-generation skill ([8562626](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/8562626035e58821f4ac697b1db36f711eac7a31))
* **uds-image:** minimal skill stub for image-svc craft step ([dca263c](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/dca263c3fb018bdf73f2cb041cd21a9f5085b8b8))
* **uds-image:** shared + per-brand image rules (ionos photoreal/cutout + 7 brands) ([88bdd77](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/88bdd770edb1644f19dcd8e839b72a8d7a638af4))

## [1.7.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.7.0...v1.7.1) (2026-06-04)


### Miscellaneous

* **animation:** polish frame and typo animations ([58f2503](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/58f250322b9cc30bac54d03877881a76df4f015a))

## [1.7.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.6.0...v1.7.0) (2026-06-04)


### Features

* **illustration:** cluster to ionos brand specific rules ([260adfe](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/260adfeb88aaaf2f2518bbbb8cbcb86e6204176e))

## [1.6.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.5.1...v1.6.0) (2026-06-02)


### Features

* **illustration:** ai specific color definition ([53a85b2](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/53a85b251bed85fe083387a6faa04b1b3cb07631))


### Bug Fixes

* **ci:** sync-sideload targets coreinstaller@VM and ~/pipeline/uds-orchestrator ([e36b4fb](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/e36b4fb02b13da79b006c50947663979d6b914d6))


### Miscellaneous

* **illustration:** new ionos specific ai setting ([c5e4b86](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/c5e4b863e7c52f5abce23d65e879154acaf693f9))

## [1.5.1](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.5.0...v1.5.1) (2026-05-29)


### Bug Fixes

* **skills:** correct four audit findings across illustration + react skills ([29d5b89](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/29d5b899ab6797d823eb7408431af60bb6242b1e))

## [1.5.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.4.0...v1.5.0) (2026-05-29)


### Features

* **skills:** add illustration pipeline + remotion skills; move wireframe-workspace to internal ([5b8212b](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/5b8212bfd4d454d1af143e4f314d3142d1c42e93))

## [1.4.0](https://github.com/IONOS-Web-Design-System/uds-orchestrator/compare/v1.3.0...v1.4.0) (2026-05-19)


### Features

* **skills:** sync from UDS — May 2026 component changes ([ed03cf6](https://github.com/IONOS-Web-Design-System/uds-orchestrator/commit/ed03cf6e8b9e3a88c525d0c7e6dd406e2dbe7061))

## [1.3.0] - 2026-04-23

### Features
- Full input elements and navigation rules
- Optimized skill entry file and new rules
- Automated release workflow

### Bug Fixes
- Use PAT to resolve CI permission issue
