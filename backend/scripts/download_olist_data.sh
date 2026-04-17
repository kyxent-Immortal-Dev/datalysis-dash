#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DATA_DIR="${1:-$SCRIPT_DIR/../data}"
BASE_URL="https://raw.githubusercontent.com/olist/work-at-olist-data/master/datasets"

FILES=(
  "olist_orders_dataset.csv"
  "olist_order_items_dataset.csv"
  "olist_order_payments_dataset.csv"
  "olist_products_dataset.csv"
  "olist_customers_dataset.csv"
  "product_category_name_translation.csv"
)

mkdir -p "$DATA_DIR"

echo "Downloading Olist CSVs into: $DATA_DIR"

for file in "${FILES[@]}"; do
  url="$BASE_URL/$file"
  target="$DATA_DIR/$file"

  echo "- $file"
  curl -fsSL "$url" -o "$target"

  if [[ ! -s "$target" ]]; then
    echo "ERROR: $file is empty after download" >&2
    exit 1
  fi

  if grep -q "^404: Not Found$" "$target"; then
    echo "ERROR: $file contains a 404 body, aborting" >&2
    exit 1
  fi
done

echo
echo "Download completed successfully."
echo "File sizes:"
ls -lh "$DATA_DIR"/*.csv
