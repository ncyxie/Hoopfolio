# Hoopfolio

Krepšinio žaidėjų ir komandų skautavimo sistema.

## 1. Sprendžiamo uždavinio aprašymas

### 1.1. Sistemos paskirtis

Hoopfolio skirta krepšinio žaidėjų ir komandų stebėjimui. Sistemoje galima sudaryti stebėjimo sąrašus, nustatyti žaidėjų ir komandų prioritetus, rengti skautavimo ataskaitas bei vertinti puolimo ir gynybos gebėjimus. Pagrindiniame lange pateikiama duomenų suvestinė.

### 1.2. Funkciniai reikalavimai

**Neprisijungęs naudotojas gali:**
- Registruotis ir prisijungti prie sistemos.

**Skaitytojas (`reader`) gali:**
- Peržiūrėti stebėjimo sąrašus, žaidėjus, komandas ir skautavimo ataskaitas;
- Filtruoti duomenis ir perjungti sąrašų puslapius;
- Peržiūrėti suvestinę, paskyros informaciją ir atsijungti.

**Analitikas (`analyst`) gali:**
- Atlikti visus skaitytojo veiksmus;
- Kurti, redaguoti ir šalinti savo stebėjimo sąrašus bei jų objektus;
- Kurti ataskaitas savo sąrašuose, redaguoti ir šalinti savo ataskaitas.

**Administratorius (`admin`) gali:**
- Valdyti visus stebėjimo sąrašus, jų objektus ir ataskaitas;
- Peržiūrėti naudotojus ir keisti jų roles.

## 2. Sistemos architektūra

- **Front-End** – React, JavaScript, Vite, CSS;
- **Back-End** – Python, FastAPI, SQLAlchemy;
- **Duomenų bazė** – PostgreSQL.

Duomenys perduodami per REST API JSON formatu. Autentifikacijai naudojami JWT prieigos žetonai ir atnaujinimo žetonai.

[Diegimo diagrama](docs/diegimo_diagrama.png) · [Naudotojo sąsajos wireframe](docs/wireframes/) · [API specifikacija](docs/api-spec.yaml)

## 3. Diegimas ir paleidimas

### Viešai pasiekiama sistema

Kliento ir serverio dalys publikuojamos Vercel platformoje, PostgreSQL duomenų bazė talpinama Neon platformoje.

- Naudotojo sąsaja: https://hoopfolio-app.vercel.app
- REST API: https://hoopfolio-api.vercel.app
- Swagger: https://hoopfolio-api.vercel.app/docs

### Vietinis paleidimas

Reikalavimai: Python, PostgreSQL, Node.js ir npm. Komandos pateiktos Windows PowerShell aplinkai.

#### Serverio dalis

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

Sukuriama PostgreSQL duomenų bazė `hoopfolio`. Faile `.env` nurodomi prisijungimo duomenys ir sugeneruotas `JWT_SECRET`. Jei `.env` jau yra, kopijavimo komanda praleidžiama.

```powershell
python -c "from database import engine; from models import Base; Base.metadata.create_all(bind=engine)"
python seed.py
python -m uvicorn main:app --reload
```

#### Kliento dalis

Atskirame terminale:

```powershell
node -v
npm -v
cd frontend
npm install
npm run dev
```

- Naudotojo sąsaja: http://localhost:5173
- REST API: http://127.0.0.1:8000
- Swagger: http://127.0.0.1:8000/docs
- OpenAPI: http://127.0.0.1:8000/openapi.json

Diegimo nustatymai pateikti `.env.example` ir `frontend/.env.example`.

### Naudotojų rolės

Naujoms paskyroms priskiriama `reader` rolė. Užregistravus paskyras, roles galima pakeisti projekto šakniniame aplanke:

```powershell
python set_role.py skautas@example.com admin
python set_role.py analyst@example.com analyst
python set_role.py reader@example.com reader
```

Pakeitus rolę prisijungiama iš naujo.

## 4. Testavimas

[Postman kolekcija](postman/Hoopfolio_L1_L2_Postman_Kolekcija.json). Nurodomi `adminEmail`, `adminPassword`, `analystEmail` ir `analystPassword` kintamieji. Kolekcija paleidžiama nuo `00 | JWT prisijungimas` grupės.

Swagger sąsajoje prisijungiama per `POST /auth/login`, o gautas `access_token` įvedamas paspaudus **Authorize**. Sesijos atnaujinimui ir atsijungimui naudojami `POST /auth/refresh` ir `POST /auth/logout`.

Duomenų peržiūra per pgAdmin:

```sql
SELECT * FROM watchlists;
SELECT * FROM watchlist_entries;
SELECT * FROM scouting_reports;
SELECT id, email, role FROM users;
SELECT id, user_id, expires_at, revoked FROM login_sessions;
```

Kliento dalies testavimas ir surinkimas:

```powershell
cd frontend
npm test
npm run build
npm run preview
```

Peržiūros adresas `http://localhost:4173` įtraukiamas į `FRONTEND_ORIGINS` faile `.env`, po to serveris paleidžiamas iš naujo.

### Testavimo duomenų bazės atkūrimas

Tik vietinei testavimo duomenų bazei. Sustabdžius serverį, pašalinamas debesijos `DATABASE_URL` kintamasis iš terminalo aplinkos (jei nustatytas) ir patikrinama, ar `.env` nurodyta vietinė duomenų bazė, o ne debesijos `DATABASE_URL`. Komandos ištrina lenteles ir jų duomenis.

```powershell
python -c "from database import engine; from models import Base; Base.metadata.drop_all(bind=engine)"
python -c "from database import engine; from models import Base; Base.metadata.create_all(bind=engine)"
python seed.py
```

Paskyros registruojamos ir rolės priskiriamos iš naujo.

## Licencija

[MIT](LICENSE). Fotografija: [Onur Bahadır, Pexels](https://www.pexels.com/photo/ball-on-an-empty-basketball-court-15476801/) ([licencija](https://www.pexels.com/license/)).
