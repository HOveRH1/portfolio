import os

import matplotlib.pyplot as plt
import pandas as pd
import requests
from dotenv import load_dotenv
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error


load_dotenv()
TOKEN = os.getenv("KINOPOISK_TOKEN")

API_BASE = "https://kinopoiskapiunofficial.tech/api/v2.2"
HEADERS = {
    "X-API-KEY": TOKEN,
    "accept": "application/json",
}


def usd_amount(items, kind):
    """Берём сумму нужного типа только в долларах, чтобы не смешивать валюты."""
    for item in items:
        if (
            item.get("type") == kind
            and item.get("currencyCode") == "USD"
            and item.get("amount", 0) > 0
        ):
            return item["amount"]
    return 0


if not TOKEN:
    raise ValueError("Не найден KINOPOISK_TOKEN в файле .env")

# Берём популярные фильмы: у них чаще заполнены сборы.
response = requests.get(
    f"{API_BASE}/films",
    headers=HEADERS,
    params={
        "type": "FILM",
        "order": "NUM_VOTE",
        "page": 1,
    },
    timeout=15,
)
response.raise_for_status()

movies = response.json()["items"]

rows = []

for movie in movies[:25]:
    film_id = movie["kinopoiskId"]

    box_response = requests.get(
        f"{API_BASE}/films/{film_id}/box_office",
        headers=HEADERS,
        timeout=15,
    )

    if box_response.status_code != 200:
        continue

    items = box_response.json().get("items", [])

    # В Кинопоиске бюджет — BUDGET, мировые сборы — WORLD
    # (вместо budget / revenue в TMDB).
    budget = usd_amount(items, "BUDGET")
    revenue = usd_amount(items, "WORLD")

    if budget > 0 and revenue > 0:
        rows.append(
            {
                "title": (
                    movie.get("nameRu")
                    or movie.get("nameEn")
                    or str(film_id)
                ),
                "budget": budget,
                "revenue": revenue,
            }
        )

df = pd.DataFrame(rows)

if len(df) < 2:
    raise SystemExit(
        "Мало данных с бюджетом и сборами в USD. "
        "Попробуй увеличить количество фильмов в выборке."
    )

print(df)

X = df[["budget"]]
y = df["revenue"]

# Обучение модели на примерах.
model = LinearRegression()
model.fit(X, y)

# Использование обученной модели.
predictions = model.predict(X)

print("MAE:", mean_absolute_error(y, predictions))

plt.scatter(df["budget"], df["revenue"])
plt.plot(df["budget"], predictions)

plt.xlabel("Budget (USD)")
plt.ylabel("World fees (USD)")
plt.title("Budget -> World fees (Kinopoisk API)")
plt.tight_layout()
plt.show()
