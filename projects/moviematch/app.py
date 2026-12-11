import json
import os
import random
import re

import requests
import streamlit as st
from dotenv import load_dotenv


load_dotenv()

TOKEN = os.getenv("KINOPOISK_TOKEN")
LLM_KEY = os.getenv("OPENAI_API_KEY")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

API_BASE = "https://kinopoiskapiunofficial.tech/api/v2.2"
FILMS_URL = f"{API_BASE}/films"
DETAILS_URL = f"{API_BASE}/films/{{id}}"

# ID жанров взяты из ответа /api/v2.2/films/filters.
# Важно: API принимает только ОДИН жанр в запросе, поэтому для
# одного настроения мы делаем несколько запросов и объединяем результаты.
MOODS = {
    "😂 Хочу посмеяться": [13],                   # комедия
    "😱 Хочу страшное": [17, 1],                  # ужасы, триллер
    "❤️ Хочу романтику": [4],                     # мелодрама
    "🚀 Хочу приключения": [7, 11],               # приключения, боевик
    "🤯 Хочу подумать": [2, 5, 1],                # драма, детектив, триллер
    "😌 Что-нибудь лёгкое": [13, 19, 18],         # комедия, семейный, мультфильм
}

# Отдельное безопасное правило для семейного просмотра.
FAMILY_GENRES = [19, 18, 33]                      # семейный, мультфильм, детский
ADULT_GENRE = "для взрослых"

COMPANIES = [
    "👤 Один / одна",
    "❤️ Вдвоём",
    "👨‍👩‍👧 С семьёй",
    "🎉 С друзьями",
]

DEFAULTS = {
    "mood": list(MOODS.keys())[0],
    "company": COMPANIES[0],
    "min_rating": 7.0,
    "year_from": 2010,
    "limit": 3,
    "max_length": 0,
    "favorites": [],
}


# ---------- Работа с API ----------

def _headers():
    return {
        "X-API-KEY": TOKEN,
        "accept": "application/json",
    }


def fetch_movies(genre_id, min_rating, year_from):
    """Один запрос к списку фильмов: в API можно передать только один жанр."""
    params = {
        "type": "FILM",
        "order": "RATING",
        "genres": genre_id,
        "ratingFrom": min_rating,
        "yearFrom": year_from,
        "page": 1,
    }

    response = requests.get(
        FILMS_URL,
        headers=_headers(),
        params=params,
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


def fetch_details(film_id):
    """В списке нет описания — берём его из карточки конкретного фильма."""
    response = requests.get(
        DETAILS_URL.format(id=film_id),
        headers=_headers(),
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


def get_movies(mood, company, min_rating, year_from, limit=3, pool_multiplier=1):
    if not TOKEN:
        raise ValueError("Не найден KINOPOISK_TOKEN в файле .env")

    is_family = company == "👨‍👩‍👧 С семьёй"
    genre_ids = FAMILY_GENRES if is_family else MOODS[mood]

    raw_lists = {}
    films = {}

    # Собираем фильмы по каждому жанру настроения, убираем дубликаты по id.
    for genre_id in genre_ids:
        data = fetch_movies(genre_id, min_rating, year_from)
        raw_lists[f"genre_{genre_id}"] = data

        for film in data.get("items", []):
            genre_names = [
                item.get("genre", "") for item in film.get("genres", [])
            ]
            if is_family and ADULT_GENRE in genre_names:
                continue
            films.setdefault(film["kinopoiskId"], film)

    candidates = list(films.values())
    random.shuffle(candidates)
    selected = candidates[: limit * pool_multiplier]

    details = {}
    enriched = []

    for film in selected:
        try:
            info = fetch_details(film["kinopoiskId"])
            details[str(film["kinopoiskId"])] = info

            # Дополняем короткую карточку полями из подробного ответа.
            extra = {
                key: value
                for key, value in info.items()
                if value not in (None, "", [])
            }
            film = {**film, **extra}
        except requests.exceptions.RequestException:
            # Если карточка недоступна, показываем то, что вернул список.
            pass

        enriched.append(film)

    raw_data = {
        "list_responses": raw_lists,
        "details": details,
    }
    return enriched, raw_data


def filter_by_duration(movies, max_length, limit):
    if not max_length:
        return movies[:limit]

    suitable = [
        movie
        for movie in movies
        if not movie.get("filmLength") or movie["filmLength"] <= max_length
    ]
    return suitable[:limit]


# ---------- Разбор свободной фразы (Challenge) ----------

def parse_request_local(text):
    """Запасной разбор без внешней LLM: по ключевым словам и числам."""
    low = text.lower()

    if "не детск" in low or "без дет" in low or "не для дет" in low:
        low = low.replace("детск", " ").replace("дет", " ")

    if any(w in low for w in ("смеш", "комед", "юмор", "весел")):
        mood = "😂 Хочу посмеяться"
    elif any(w in low for w in ("страш", "ужас", "хоррор", "жутк")):
        mood = "😱 Хочу страшное"
    elif any(w in low for w in ("романт", "любв", "свидан")):
        mood = "❤️ Хочу романтику"
    elif any(w in low for w in ("приключ", "путеш", "экшен", "боевик")):
        mood = "🚀 Хочу приключения"
    elif any(w in low for w in ("подумать", "смысл", "интеллект", "детектив", "драм")):
        mood = "🤯 Хочу подумать"
    else:
        mood = "😌 Что-нибудь лёгкое"

    if any(w in low for w in ("семь", "ребён", "ребен", "дети", "дет")):
        company = "👨‍👩‍👧 С семьёй"
    elif any(w in low for w in ("вдвоём", "вдвоем", "парой", "свидан")):
        company = "❤️ Вдвоём"
    elif any(w in low for w in ("четверо", "друз", "компани")):
        company = "🎉 С друзьями"
    else:
        company = "👤 Один / одна"

    min_rating = DEFAULTS["min_rating"]
    rating_match = re.search(
        r"(?:рейтинг|рэйтинг|оценк)[^\d]{0,20}(\d(?:[.,]\d)?)", low
    )
    if rating_match:
        min_rating = float(rating_match.group(1).replace(",", "."))
    elif "высокий рейтинг" in low:
        min_rating = 8.0

    year_from = DEFAULTS["year_from"]
    year_match = re.search(r"(?:после|не старше|с|от)\s*((?:19|20)\d{2})", low)
    if year_match:
        year_from = int(year_match.group(1))

    max_length = 0
    length_match = re.search(r"(\d{1,3})\s*(?:мин|минут)", low)
    if length_match:
        max_length = int(length_match.group(1))

    return validate_filters(
        {
            "mood": mood,
            "company": company,
            "min_rating": min_rating,
            "year_from": year_from,
            "limit": DEFAULTS["limit"],
            "max_length": max_length,
        }
    )


def parse_request_llm(text):
    """Необязательный режим: LLM превращает фразу в фильтры, а не в фильмы."""
    if not LLM_KEY:
        return None

    prompt = (
        "Ты помощник MovieMatch. Преврати запрос пользователя в фильтры "
        "для API Кинопоиска. Верни ТОЛЬКО JSON без пояснений.\n"
        "Поля: mood (один из: " + ", ".join(MOODS) + "), "
        "company (один из: " + ", ".join(COMPANIES) + "), "
        "min_rating (число 5-9), year_from (1980-2026), "
        "limit (1-6), max_length (0 если без ограничения, иначе минуты).\n"
        "Не придумывай фильмы и названия — только фильтры.\n"
        "Запрос: " + text
    )

    response = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {LLM_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": LLM_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "response_format": {"type": "json_object"},
        },
        timeout=20,
    )
    response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"]
    return validate_filters(json.loads(content))


def validate_filters(filters):
    """Проверяем значения: фильтры задаём только из разрешённого набора."""
    mood = filters.get("mood")
    if mood not in MOODS:
        mood = DEFAULTS["mood"]

    company = filters.get("company")
    if company not in COMPANIES:
        company = DEFAULTS["company"]

    try:
        min_rating = float(filters.get("min_rating", DEFAULTS["min_rating"]))
    except (TypeError, ValueError):
        min_rating = DEFAULTS["min_rating"]
    min_rating = max(5.0, min(9.0, min_rating))

    try:
        year_from = int(filters.get("year_from", DEFAULTS["year_from"]))
    except (TypeError, ValueError):
        year_from = DEFAULTS["year_from"]
    year_from = max(1980, min(2026, year_from))

    try:
        limit = int(filters.get("limit", DEFAULTS["limit"]))
    except (TypeError, ValueError):
        limit = DEFAULTS["limit"]
    limit = max(1, min(6, limit))

    try:
        max_length = int(filters.get("max_length", 0) or 0)
    except (TypeError, ValueError):
        max_length = 0
    max_length = max(0, min(240, max_length))

    return {
        "mood": mood,
        "company": company,
        "min_rating": min_rating,
        "year_from": year_from,
        "limit": limit,
        "max_length": max_length,
    }


def parse_request(text):
    if LLM_KEY:
        try:
            filters = parse_request_llm(text)
            if filters:
                return filters, "LLM"
        except (requests.exceptions.RequestException, ValueError, KeyError):
            st.warning("LLM недоступна — разбираю фразу локально.")

    return parse_request_local(text), "локальный разбор (без LLM)"


def explain_filters(filters):
    # Объяснение строим только из выбранных фильтров,
    # а не из выдуманных LLM данных о фильмах.
    return (
        f"Подходит под настроение «{filters['mood']}», компанию "
        f"«{filters['company']}», рейтинг от {filters['min_rating']:.1f}, "
        f"год от {filters['year_from']}"
        + (
            f", длительность до {filters['max_length']} мин"
            if filters["max_length"]
            else ""
        )
        + "."
    )


# ---------- Отображение ----------

def render_cards(movies, reason=None):
    st.session_state.setdefault("favorites", [])

    columns = st.columns(len(movies))

    for column, movie in zip(columns, movies):
        with column:
            poster = movie.get("posterUrl") or movie.get("posterUrlPreview")
            if poster:
                st.image(poster, width=250)

            title = (
                movie.get("nameRu")
                or movie.get("nameEn")
                or movie.get("nameOriginal")
                or "Без названия"
            )
            st.subheader(title)

            rating = movie.get("ratingKinopoisk") or movie.get("ratingImdb") or 0
            year = movie.get("year") or "год неизвестен"
            line = f"⭐ {rating:.1f} · {year}"
            votes = movie.get("ratingKinopoiskVoteCount")
            if votes:
                line += f" · {votes} оценок"
            st.write(line)

            genre_names = [
                item.get("genre")
                for item in movie.get("genres", [])
                if item.get("genre")
            ]
            if genre_names:
                st.write(", ".join(genre_names[:3]))

            film_length = movie.get("filmLength")
            if film_length:
                st.write(f"⏱ {film_length} мин")

            description = (
                movie.get("description")
                or movie.get("shortDescription")
                or movie.get("slogan")
            )
            st.write(description if description else "Описание отсутствует.")

            if reason:
                st.caption("💡 " + reason)

            web_url = movie.get("webUrl")
            if web_url:
                st.markdown(f"[Страница фильма на Кинопоиске]({web_url})")

            film_id = movie.get("kinopoiskId")
            if film_id:
                saved = film_id in st.session_state["favorites"]
                st.session_state.setdefault(f"fav_{film_id}", saved)
                if st.checkbox(
                    "⭐ В избранное",
                    key=f"fav_{film_id}",
                ):
                    if film_id not in st.session_state["favorites"]:
                        st.session_state["favorites"].append(film_id)
                elif film_id in st.session_state["favorites"]:
                    st.session_state["favorites"].remove(film_id)


def handle_error(error):
    if isinstance(error, requests.exceptions.HTTPError):
        status = (
            error.response.status_code if error.response is not None else "неизвестно"
        )
        if status == 401:
            st.error("Ошибка 401. Проверь KINOPOISK_TOKEN в файле .env.")
        elif status == 403:
            st.error(
                "Ошибка 403. Ключ отклонён сервисом: проверь его в профиле "
                "на kinopoiskapiunofficial.tech."
            )
        elif status == 429:
            st.error("Ошибка 429. Слишком много запросов. Попробуй позже.")
        else:
            st.error(f"API вернул ошибку: {status}")
    elif isinstance(error, requests.exceptions.RequestException):
        st.error(
            "Не удалось подключиться к API. "
            "Проверь интернет и попробуй ещё раз."
        )
    else:
        st.error(f"Ошибка: {error}")


for key, value in DEFAULTS.items():
    st.session_state.setdefault(key, value)

st.set_page_config(
    page_title="MovieMatch — Кинопоиск",
    page_icon="🎬",
    layout="wide",
)

st.title("🎬 MovieMatch")
st.write("Выбери настроение — получи фильмы из реального API Кинопоиска.")

base_tab, phrase_tab = st.tabs(
    ["🎛 Базовый подбор", "💬 Подбор по фразе (Challenge)"]
)


# ---------- Base ----------

with base_tab:
    mood = st.selectbox(
        "Какое настроение?",
        list(MOODS.keys()),
        key="mood",
    )

    company = st.radio(
        "С кем смотрим?",
        COMPANIES,
        horizontal=True,
        key="company",
    )

    min_rating = st.slider(
        "Минимальный рейтинг",
        min_value=5.0,
        max_value=9.0,
        step=0.1,
        key="min_rating",
    )

    year_from = st.number_input(
        "Фильмы не старше года",
        min_value=1980,
        max_value=2026,
        step=1,
        key="year_from",
    )

    limit = st.number_input(
        "Сколько фильмов показать",
        min_value=1,
        max_value=6,
        step=1,
        key="limit",
    )

    max_length = st.number_input(
        "Длительность не больше минут (0 — без фильтра)",
        min_value=0,
        max_value=240,
        step=10,
        key="max_length",
    )

    col1, col2 = st.columns([1, 1])

    with col1:
        find = st.button("🎬 Подобрать фильмы", type="primary")

    with col2:
        surprise = st.button("🎲 Удиви меня")

    if surprise:
        st.session_state["mood"] = random.choice(list(MOODS.keys()))
        st.session_state["company"] = random.choice(COMPANIES)
        st.session_state["min_rating"] = round(random.uniform(6.5, 8.5), 1)
        st.session_state["year_from"] = random.randint(2000, 2020)
        st.session_state["limit"] = random.randint(3, 5)
        st.session_state["max_length"] = 0
        st.session_state["base_result"] = None
        st.rerun()

    # Результат хранится в session_state: карточки не пропадают после
    # нажатия на checkbox «В избранное» или изменения фильтров.
    if find:
        try:
            filters = validate_filters(
                {
                    "mood": mood,
                    "company": company,
                    "min_rating": min_rating,
                    "year_from": int(year_from),
                    "limit": int(limit),
                    "max_length": int(max_length),
                }
            )

            pool = 3 if filters["max_length"] else 1
            movies, raw_data = get_movies(
                filters["mood"],
                filters["company"],
                filters["min_rating"],
                filters["year_from"],
                filters["limit"],
                pool,
            )
            movies = filter_by_duration(
                movies, filters["max_length"], filters["limit"]
            )

            st.session_state["base_result"] = {
                "movies": movies,
                "filters": filters,
                "raw": raw_data,
            }

        except Exception as error:
            handle_error(error)

    result = st.session_state.get("base_result")
    if result:
        if not result["movies"]:
            st.warning(
                "Ничего не найдено. "
                "Попробуй снизить рейтинг или изменить фильтры."
            )
        else:
            render_cards(
                result["movies"], explain_filters(result["filters"])
            )

        with st.expander("🔍 Посмотреть сырой ответ API"):
            st.json(result["raw"])

    st.divider()
    st.write(f"⭐ В избранном: {len(st.session_state['favorites'])} фильмов")


# ---------- Challenge ----------

with phrase_tab:
    st.subheader("💬 Опиши фильм обычными словами")
    st.write(
        "Например: «Нас четверо, хочется вечером чего-нибудь смешного, "
        "но не детского, желательно после 2018 года»."
    )

    if not LLM_KEY:
        st.info(
            "Без OPENAI_API_KEY в .env фраза разбирается локальными правилами. "
            "Добавь ключ, чтобы фильтры определяла LLM."
        )

    phrase = st.text_area(
        "Твой запрос",
        height=100,
        placeholder="Нас четверо, хочется смешного, но не детского, после 2018 года",
    )

    if st.button("🧠 Понять запрос и подобрать", type="primary"):
        if not phrase.strip():
            st.warning("Напиши, какое настроение и компанию ты хочешь.")
        else:
            try:
                filters, source = parse_request(phrase)

                pool = 3 if filters["max_length"] else 1
                movies, raw_data = get_movies(
                    filters["mood"],
                    filters["company"],
                    filters["min_rating"],
                    filters["year_from"],
                    filters["limit"],
                    pool,
                )
                movies = filter_by_duration(
                    movies, filters["max_length"], filters["limit"]
                )

                st.session_state["phrase_result"] = {
                    "movies": movies,
                    "filters": filters,
                    "source": source,
                    "raw": raw_data,
                }

            except Exception as error:
                handle_error(error)

    result = st.session_state.get("phrase_result")
    if result:
        st.write(f"**Что понял AI ({result['source']}):**")
        st.json(result["filters"])

        if not result["movies"]:
            st.warning(
                "Ничего не найдено по этим фильтрам. "
                "Попробуй переформулировать запрос."
            )
        else:
            st.write("Фильмы, которые реально вернул API:")
            render_cards(
                result["movies"], explain_filters(result["filters"])
            )

        with st.expander("🔍 Посмотреть сырой ответ API"):
            st.json(result["raw"])


st.divider()

st.caption(
    "Данные: Kinopoisk API Unofficial — неофициальный API. "
    "Этот продукт не является официальным и не одобрен Кинопоиском/Яндексом."
)
