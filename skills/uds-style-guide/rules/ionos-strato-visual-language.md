<!-- codegen:omit -->
# IONOS and STRATO visual language

Applies to designs, prototypes and product code for the **IONOS** and **STRATO** brands. It does not cover the other UDS brands.

## 1. Decide the context first

Every IONOS or STRATO design is either **e-commerce** or **not e-commerce**, and that choice sets the platform theme and the app background.

- **E-commerce:** pages that sell, such as product, pricing, plan comparison, shop and checkout pages, and landing pages for a product.
- **Not e-commerce:** everything else, such as control panels, dashboards, account and settings pages, admin and internal tools.

If the brief does not make it clear, ask the person before you build.

| | E-commerce | Not e-commerce |
| --- | --- | --- |
| Platform theme (`data-platform`) | `comfortable` | `compact` |
| App background | `surface-base` | `surface-subtle` |

## 2. Separate container layers with background colour

Show that one container sits on another (a section on the page, a card in a section, a panel beside content) with a change of background colour.

- **Borders: never.** Do not use a border or an outline to set a container apart from what it sits on. This is a hard rule. Components keep their own built-in borders and states (an input field, a secondary button).
- **Shadows: avoid.** Do not use a shadow to set a container apart either. This is a strong suggestion rather than a hard rule.

## 3. Container backgrounds per brand

| Brand | Container backgrounds allowed |
| --- | --- |
| IONOS | `surface-base`, `surface-subtle` (no others) |
| STRATO | `surface-base`, `surface-subtle`, `surface-subtlest` |

- Start from the app background in section 1, then give each container layer on it a different allowed background.
- IONOS has only two, so its layers alternate: a `surface-subtle` app background takes `surface-base` containers, and a `surface-base` app background takes `surface-subtle` containers.
- STRATO can use `surface-subtlest` for a third layer. In STRATO's light theme `surface-subtlest` is white and `surface-base` a light grey, so check the result on screen rather than assuming which is lighter.
- Pair every surface with its matching text tokens (`text-base` on `surface-base`, and so on), and use the same tokens in dark mode.
<!-- /codegen:omit -->
