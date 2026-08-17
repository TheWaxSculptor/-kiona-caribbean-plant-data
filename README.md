# Kiona Caribbean Plant Data Pilot

A public, searchable prototype that connects Caribbean crops with documented USDA FoodData Central records and visible quality notes.

## What is included

- 12 Caribbean crop records
- 17 normalized nutrient fields per record
- Stable USDA FoodData Central identifiers and source links
- Kiona-curated local names, botanical mappings, relevance notes, and review flags
- A downloadable Excel research workbook
- A plain JSON dataset at `data/plants.json`

The website is static HTML, CSS, and JavaScript. It does not collect user data and does not require a server or database.

## Publish with GitHub Pages

1. Create a public GitHub repository and push this directory to the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose the `main` branch and `/(root)` folder, then select **Save**.

The `.nojekyll` file keeps the site’s static assets unchanged during deployment.

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Governance boundary

This pilot contains public food-composition records only. It includes no participant, clinical, household, or geolocation data. Botanical mappings, local names, and Kiona relevance notes are project-curated fields and should be reviewed as the dataset expands.

## Source

USDA FoodData Central SR Legacy, April 2018 final release. Source data are public domain under CC0 1.0. Retrieval date: 17 August 2026.
