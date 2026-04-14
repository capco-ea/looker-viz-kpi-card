# KPI Card — Looker Custom Visualization

A summary card visualization for Looker dashboards showing up to 4 configurable KPI metrics with a stacked horizontal bar for segment breakdown.

![KPI Card Example](https://via.placeholder.com/600x280/f5f5f5/333?text=KPI+Card+Preview)

---

## Setup (Admin — one time)

An admin needs to install the visualization in your Looker instance before analysts can use it.

### Option A: LookML Project (recommended)

1. In Looker, go to **Develop > Manage LookML Projects > New LookML Project**
2. Choose **Blank Project**
3. Name it `viz-kpi-card`
4. Create a new file called `manifest.lkml` with this content:

```lkml
project_name: "viz-kpi-card"

constant: VIS_LABEL {
  value: "KPI Card"
  export: override_optional
}

constant: VIS_ID {
  value: "kpi-card-custom"
  export: override_optional
}

visualization: {
  id: "@{VIS_ID}"
  url: "https://trulytribal.github.io/looker-viz-kpi-card/kpi-card.js"
  label: "@{VIS_LABEL}"
}
```

5. Click **Deploy to Production**
6. The "KPI Card" visualization is now available to all users

### Option B: Admin Upload

1. Go to **Admin > Platform > Visualizations**
2. Click **Add Visualization**
3. Set:
   - **ID:** `kpi-card-custom`
   - **Label:** `KPI Card`
   - **Main File:** paste the URL `https://trulytribal.github.io/looker-viz-kpi-card/kpi-card.js`
4. Save

---

## Using the KPI Card

### Step 1: Build your query

Open any Explore and build a query with:

- **1 dimension** — this becomes the segment labels in the stacked bar (e.g., product name, channel, card type, region)
- **1–4 measures** — these become the KPI values shown on the card (e.g., sessions, orders, revenue, conversion rate)

Example query:

| Offer Card | Sessions | Purchases | Orders | Revenue |
|---|---|---|---|---|
| Card A ($29.95) | 6,037 | 272 | 182 | $6,970.09 |
| Card B ($39) | 15,570 | 956 | 876 | $43,087.45 |

### Step 2: Select the visualization

1. Run your query
2. Click the **Visualization** tab
3. In the chart type picker, scroll down or search for **KPI Card**
4. Your data renders as a summary card

### Step 3: Configure the card

Click the **gear icon** (Edit Settings) to open the config panel. Options are grouped into sections:

#### Labels
| Setting | What it does |
|---|---|
| **Card Title** | Custom title (e.g., "MLP Laundry"). Leave blank to hide. |
| **Subtitle** | Secondary text (e.g., "Jan 1 – Apr 8, 2026"). Leave blank to hide. |

#### KPIs
| Setting | What it does |
|---|---|
| **KPI 1–4 Measure** | Pick which query measure appears in each of the 4 KPI slots. By default, measures are assigned in order. |
| **KPI 1–4 Label** | Override the label text. Leave blank to use the measure's name from the query. |
| **KPI 1–4 Format** | How to format the number: **Auto** (uses Looker's format), **Number** (1,234), **Currency** ($1,234.56), **Percent** (45.3%). |

#### Bar
| Setting | What it does |
|---|---|
| **Bar Measure** | Which measure determines segment widths in the stacked bar. Typically "Orders" or whatever your primary count metric is. |
| **Show Stacked Bar** | Toggle the bar on/off. |
| **Show Top Segment Label** | Toggle the "Top: Card B — 98.7% of total" text below the bar. |
| **Min % to Show Label** | Segments narrower than this threshold won't show a text label inside the bar. Default: 15%. |

#### Colors
| Setting | What it does |
|---|---|
| **Segment 1–5** | Color pickers for each segment in the stacked bar. Segments are ordered by value (largest first). Default palette: emerald, blue, amber, slate, red. |

---

## Dashboard Layout Tips

Each KPI Card tile shows **one card**. To recreate a multi-card grid like the Offer Wall Analyzer:

1. Create a Looker dashboard
2. Add multiple tiles, each with a different filtered query (e.g., one per offer page)
3. Arrange tiles in a 2x2 grid using Looker's dashboard layout editor
4. Set each tile's title to the offer/product name, or use the Card Title config option

### Sizing recommendations

- **Tile width:** 6–8 grid units works well for a 2-column layout
- **Tile height:** 4–5 grid units fits the KPIs + bar comfortably
- **Dashboard width:** set to "Fixed" at 12 units for consistent 2x2 layout

---

## Troubleshooting

| Problem | Solution |
|---|---|
| "KPI Card" doesn't appear in viz picker | Check that the LookML project is deployed to production, or the admin visualization is saved |
| Card is blank | Ensure your query has at least 1 dimension and 1 measure, then run the query before switching viz type |
| Bar doesn't show | Check that "Show Stacked Bar" is enabled and that "Bar Measure" is set to a measure with non-zero values |
| Numbers look wrong | Try changing the KPI Format from "Auto" to "Currency" or "Number" explicitly |
| Colors don't match expectations | Segments are ordered by value (largest first). Segment 1 color = largest segment. |

---

## Source

Repo: https://github.com/trulytribal/looker-viz-kpi-card
