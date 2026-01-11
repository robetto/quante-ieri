# 🪵 Quante Ieri? - Piano di Progetto

> **Data creazione:** 2026-01-11  
> **Ultimo aggiornamento:** 2026-01-11  
> **Stato:** Pianificazione ✅

---

## 📋 Descrizione del Progetto

**"Quante Ieri?"** è un'applicazione per tracciare quante volte si rompe la punta della matita durante il giorno e perché.

> *"Mi si è rotta la punta... di nuovo."* 😤✏️

### Concept
Un'app leggermente ironica/frustrante (ma simpatica) per chi usa le matite e vuole tenere traccia di quante volte la punta si rompe. Ogni rottura è un piccolo momento di frustrazione da registrare!

### Piattaforme Target
- **App Mobile:** React Native (iOS + Android)
- **Sito Web:** React (Vite)
- **Backend:** Supabase Cloud (→ Self-hosted in futuro)

### Filosofia
- Semplicità e ironia
- Animazioni premium e soddisfacenti
- Condivisione del codice dove possibile
- Backend unico per tutte le piattaforme

---

## 🏗️ Architettura

```
┌─────────────────┐     ┌─────────────────┐
│   React Native  │     │    Sito Web     │
│   (Expo)        │     │    (Vite/React) │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └───────────┬───────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │   Supabase Cloud      │
         │   - Auth              │
         │   - Database (PostgreSQL)
         │   - Realtime          │
         │   - Storage (opzionale)
         └───────────────────────┘
```

---

## 📊 Schema Database

### Tabella: `users` (gestita da Supabase Auth)
Supabase gestisce automaticamente l'autenticazione. Estendiamo con una tabella profilo.

### Tabella: `profiles`
| Campo | Tipo | Note |
|-------|------|------|
| id | UUID | PK, riferimento a auth.users |
| username | TEXT | Opzionale, nome visualizzato |
| created_at | TIMESTAMP | Default now() |
| updated_at | TIMESTAMP | Auto-update |

### Tabella: `break_logs` (Log Punte Rotte)
| Campo | Tipo | Note |
|-------|------|------|
| id | UUID | PK, auto-generato |
| user_id | UUID | FK → auth.users |
| reason_id | UUID | FK → reasons (opzionale) |
| custom_reason | TEXT | Motivo custom se non usa predefinito |
| broken_at | TIMESTAMP | Data/ora della rottura (default: now()) |
| frustration_level | INTEGER | 1-5 livello frustrazione (opzionale, fun feature) |
| notes | TEXT | Note aggiuntive (opzionale) |
| created_at | TIMESTAMP | Data creazione record |

### Tabella: `reasons` (Motivi Predefiniti)
| Campo | Tipo | Note |
|-------|------|------|
| id | UUID | PK |
| user_id | UUID | FK → auth.users (null = globale) |
| label | TEXT | Etichetta del motivo |
| emoji | TEXT | Emoji associata |
| is_default | BOOLEAN | Se è un motivo predefinito |
| sort_order | INTEGER | Ordine di visualizzazione |

### Motivi Predefiniti Suggeriti
| Emoji | Motivo | Descrizione |
|-------|--------|-------------|
| 💪 | Troppa pressione | Ho premuto troppo forte |
| � | Caduta | La matita è caduta |
| 🧱 | Mina fragile | Mina di scarsa qualità |
| � | Punta troppo fine | L'ho fatta troppo sottile |
| 😤 | Rabbia | Momento di frustrazione |
| 🤷 | Boh | Non so perché |
| ❓ | Altro | Motivo personalizzato |

---

## 🔐 Autenticazione

### Metodi supportati (Supabase Auth)
1. **Email + Password** (base)
2. **Google OAuth** ✅
3. **Discord OAuth** ✅
4. **Magic Link** (opzionale, futuro)

### Configurazione OAuth

#### Google
1. Creare progetto su [Google Cloud Console](https://console.cloud.google.com/)
2. Abilitare Google+ API
3. Creare credenziali OAuth 2.0
4. Aggiungere redirect URI: `https://<project>.supabase.co/auth/v1/callback`

#### Discord
1. Creare app su [Discord Developer Portal](https://discord.com/developers/applications)
2. Aggiungere redirect URI: `https://<project>.supabase.co/auth/v1/callback`
3. Copiare Client ID e Client Secret

### Flusso
1. Registrazione con email/password OPPURE OAuth
2. Login con qualsiasi metodo configurato
3. Persistenza sessione su device/browser
4. Auto-refresh del token
5. Deep linking per OAuth callback (mobile)

---

## 📱 Funzionalità App/Sito

### Schermate Principali (3)

```
┌─────────────────────────────────────────────────┐
│  [📅 Calendario]  [📊 Stats]  [👤 Profilo]  │
└─────────────────────────────────────────────────┘
```

---

### 1. 📅 Calendario (Home)
La schermata principale è un **calendario interattivo** con effetti 3D.

#### Elementi UI
- Calendario mensile con giorni cliccabili
- Badge con numero rotture per giorno
- Oggi evidenziato
- Bottone FAB "+ Punta Rotta!" sempre visibile

#### Interazioni
- **Tap su giorno** → Apre dettaglio del giorno (lista rotture)
- **Swipe** → Cambia mese
- **Long press su giorno** → Aggiunta rapida

#### 🎨 Animazioni Speciali
- **3D Tilt Effect** → Il calendario si inclina seguendo il mouse/dito
- **Parallax layers** → Sfondo, calendario e FAB su layer diversi
- **Day hover** → Giorno si "solleva" con ombra
- **Month transition** → Flip 3D o slide con spring

---

### 2. 📊 Statistiche
Dashboard con grafici e numeri.

#### Elementi UI
- Card "Rotture Oggi" (grande, centrale)
- Card "Rotture Questa Settimana"
- Card "Rotture Questo Mese"
- Grafico a barre (ultimi 7 giorni)
- Pie chart motivi più frequenti
- "Streak" giorni senza rotture (🔥)
- Record personale (giorno peggiore)

#### 🎨 Animazioni Speciali
- **Counter animato** → Numeri che "contano" all'apertura
- **Chart reveal** → Barre che crescono con spring
- **Card entrance** → Stagger animation
- **3D tilt** sulle card

---

### 3. 👤 Profilo
Impostazioni e dati utente.

#### Elementi UI
- Avatar + nome utente
- Email (read-only)
- Bottone logout
- Gestione motivi custom
- Theme toggle (chiaro/scuro) - futuro
- Export dati - futuro
- Danger zone: elimina account

---

### Modal: Registra Punta Rotta
Appare quando si clicca il FAB.

#### Elementi UI
- Titolo: "Dannazione! 😤" o "Di nuovo?!"
- Selezione motivo (chips/pills animate)
- Campo note (opzionale)
- Slider frustrazione 1-5 (opzionale, fun)
- Data/ora (default: ora, modificabile)
- Bottoni: Annulla / Registra

#### 🎨 Animazioni Speciali
- **Modal entrance** → Scale + fade con spring
- **Chip selection** → Bounce + color change
- **Success** → Confetti o shake scherzoso
- **Haptic feedback** → Vibrazione su conferma

### Funzionalità Future (v2+)
- [ ] Dark mode
- [ ] Widget iOS/Android
- [ ] Export dati (CSV/JSON)
- [ ] Notifiche/reminder
- [ ] Achievements ironici ("Hai rotto 100 punte!")
- [ ] Foto della scena del crimine 📸

---

## 🎨 Design System

### Palette Colori
```css
/* Tema chiaro - Vibe "frustrazione simpatica" */
--primary: #FF6B6B;      /* Rosso corallo - frustrazione */
--primary-hover: #EE5A5A;
--secondary: #FFE66D;    /* Giallo matita */
--accent: #4ECDC4;       /* Teal - contrasto fresco */
--background: #FFF9F0;   /* Crema caldo carta */
--surface: #FFFFFF;
--surface-elevated: #FFFFFF;
--text-primary: #2D3436;
--text-secondary: #636E72;
--border: #DFE6E9;
--success: #00B894;
--danger: #FF7675;

/* Shadows per 3D effect */
--shadow-sm: 0 2px 4px rgba(0,0,0,0.05);
--shadow-md: 0 4px 12px rgba(0,0,0,0.1);
--shadow-lg: 0 8px 24px rgba(0,0,0,0.15);
--shadow-tilt: 0 20px 40px rgba(0,0,0,0.2);
```

### Typography
- **Font principale:** "Nunito" (friendly, rounded)
- **Font numeri/stats:** "Space Grotesk" (moderno, impattante)
- **Emoji:** Nativo di sistema

### Iconografia
- Stile: Outlined, rounded
- Libreria: Lucide Icons (cross-platform)

---

## 📁 Struttura Progetto

```
quante-ieri/
├── .agent/
│   └── PROJECT_PLAN.md          # Questo file
│
├── apps/
│   ├── mobile/                   # React Native (Expo)
│   │   ├── app/                  # Expo Router
│   │   ├── components/
│   │   ├── lib/
│   │   └── package.json
│   │
│   └── web/                      # Sito web (Vite + React)
│       ├── src/
│       ├── public/
│       └── package.json
│
├── packages/
│   └── shared/                   # Codice condiviso
│       ├── supabase/             # Client e types Supabase
│       ├── types/                # TypeScript types
│       └── utils/                # Utility functions
│
├── supabase/
│   ├── migrations/               # SQL migrations
│   ├── seed.sql                  # Dati iniziali
│   └── config.toml               # Config locale
│
├── package.json                  # Monorepo root
├── pnpm-workspace.yaml          # o turbo.json
└── README.md
```

---

## 🔧 Stack Tecnologico

### Frontend Mobile
- **Framework:** React Native + Expo (SDK 52+)
- **Routing:** Expo Router v4
- **State Management:** Zustand
- **Styling:** NativeWind v4 (Tailwind per RN)
- **Animazioni:** 
  - 🎬 **React Native Reanimated 3** - Engine di animazione performante
  - ✨ **Moti** - API dichiarativa per animazioni (stile Framer Motion)
  - 🎨 **React Native Skia** (opzionale) - Per grafica avanzata/lottie
- **Supabase Client:** @supabase/supabase-js
- **Offline Sync:** PowerSync (vedere sezione dedicata)

### Frontend Web
- **Framework:** Vite + React 19
- **Routing:** React Router v7
- **State Management:** Zustand
- **Styling:** Tailwind CSS v4
- **Animazioni:**
  - 🎬 **Framer Motion** - Animazioni fluide e gestures
  - ✨ **GSAP** (opzionale) - Per animazioni complesse/timeline
- **Supabase Client:** @supabase/supabase-js

### Backend (Supabase)
- **Database:** PostgreSQL
- **Auth:** Supabase Auth (Email + Google + Discord)
- **Realtime:** Supabase Realtime
- **API:** Auto-generated REST

### Monorepo Tools
- **Package Manager:** pnpm ✅
- **Monorepo:** pnpm workspaces + Turborepo

---

## 📴 Offline-First Strategy

### Soluzione: PowerSync
[PowerSync](https://www.powersync.com/) è progettato specificamente per Supabase e offre:
- Sync bidirezionale automatico
- Conflict resolution
- SQLite locale su device
- Works offline by default

### Come funziona
```
┌─────────────────┐
│   App Mobile    │
│   ┌──────────┐  │
│   │ SQLite   │  │  ← Database locale
│   │ (PowerSync) │
│   └────┬─────┘  │
└────────┼────────┘
         │ Sync automatico
         ▼
┌─────────────────┐
│  PowerSync      │
│  Cloud Service  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Supabase      │
│   PostgreSQL    │
└─────────────────┘
```

### Strategia di Sync
1. **Scritture locali:** Salvate immediatamente in SQLite
2. **Background sync:** Quando online, sync automatico con Supabase
3. **Conflict resolution:** "Last write wins" per semplicità
4. **Retry automatico:** Queue delle operazioni fallite

### Alternativa semplificata
Se PowerSync è troppo complesso per MVP:
1. Usare **Expo SQLite** + **MMKV** per storage locale
2. Implementare sync manuale con queue
3. Migrare a PowerSync in v2

### Variabili d'Ambiente PowerSync
```env
POWERSYNC_URL=https://xxxxx.powersync.journeyapps.com
POWERSYNC_PUBLIC_KEY=xxxxx
```

---

## 🚀 Roadmap di Sviluppo

### Fase 1: Setup (1-2 giorni)
1. [ ] Inizializzare monorepo con pnpm + Turborepo
2. [ ] Setup progetto Expo (mobile) con NativeWind
3. [ ] Setup progetto Vite (web) con Tailwind
4. [ ] Creare progetto Supabase Cloud
5. [ ] Configurare OAuth (Google + Discord)
6. [ ] Configurare database e migrations
7. [ ] Setup pacchetto shared (types, utils)
8. [ ] Setup PowerSync (o alternativa offline)

### Fase 2: Autenticazione (2-3 giorni)
1. [ ] Implementare login email/password
2. [ ] Implementare OAuth Google
3. [ ] Implementare OAuth Discord
4. [ ] Deep linking per OAuth mobile
5. [ ] Gestione sessione persistente
6. [ ] Protezione route
7. [ ] Animazioni pagine auth (Moti/Framer)

### Fase 3: Core Features (3-4 giorni)
1. [ ] Dashboard principale con counter animato
2. [ ] Bottone "Tempera" con animazione soddisfacente
3. [ ] Modal selezione motivo con gesture
4. [ ] Lista tempere giornaliere con animazioni lista
5. [ ] Gestione motivi custom
6. [ ] Sync offline/online

### Fase 4: Storico e Stats (2-3 giorni)
1. [ ] Vista storico/calendario interattivo
2. [ ] Statistiche con grafici animati
3. [ ] Transizioni pagina fluide

### Fase 5: Polish (2-3 giorni)
1. [ ] Micro-interazioni ovunque
2. [ ] Feedback tattile (haptics)
3. [ ] Skeleton loaders
4. [ ] Pull-to-refresh animato
5. [ ] Testing
6. [ ] Deploy web

---

## 🎬 Librerie Animazione - Dettagli

### React Native (Moti + Reanimated)

```tsx
// Esempio: Bottone "Ho Temperato" con Moti
import { MotiPressable } from 'moti/interactions'
import { MotiView } from 'moti'

const SharpenButton = () => (
  <MotiPressable
    animate={({ pressed }) => ({
      scale: pressed ? 0.9 : 1,
      opacity: pressed ? 0.8 : 1,
    })}
    transition={{ type: 'spring', damping: 15 }}
    onPress={handleSharpen}
  >
    <MotiView
      from={{ rotate: '0deg' }}
      animate={{ rotate: '360deg' }}
      transition={{ loop: true, duration: 2000 }}
    >
      <PencilIcon />
    </MotiView>
  </MotiPressable>
)
```

### Web (Framer Motion)

```tsx
// Esempio: Counter animato
import { motion, AnimatePresence } from 'framer-motion'

const Counter = ({ count }) => (
  <AnimatePresence mode="popLayout">
    <motion.span
      key={count}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      {count}
    </motion.span>
  </AnimatePresence>
)
```

### Animazioni Previste
| Elemento | Animazione | Libreria |
|----------|------------|----------|
| 📅 Calendario | **3D Tilt** seguendo mouse/touch | Framer Motion / Reanimated Sensors |
| 📅 Calendario | **Parallax layers** (sfondo/contenuto) | Framer Motion / Reanimated |
| 📅 Giorni | Hover "lift" con shadow | Framer Motion / Moti |
| 📅 Mese | Flip/slide transition | Framer Motion / Reanimated |
| 📊 Counter | Number spring counting | Moti / Framer |
| 📊 Cards | Stagger entrance + 3D tilt | Moti / Framer |
| 📊 Charts | Bar grow animation | Custom / Reanimated |
| 📝 Modal | Scale + spring entrance | Moti / Framer |
| 📝 Chips | Bounce on select | Moti / Framer |
| 🎉 Success | Confetti particles | react-confetti / custom |
| 📱 FAB | Pulse + press scale | Moti / Framer |
| 📱 Page | Shared element transitions | Reanimated / Framer |

### 3D Tilt Implementation

#### Web (Framer Motion)
```tsx
import { useMotionValue, useSpring, useTransform, motion } from 'framer-motion'

const Calendar3D = () => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  const rotateX = useTransform(y, [-300, 300], [15, -15])
  const rotateY = useTransform(x, [-300, 300], [-15, 15])
  
  const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 })
  const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 })

  return (
    <motion.div
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformPerspective: 1000,
      }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        x.set(e.clientX - rect.left - rect.width / 2)
        y.set(e.clientY - rect.top - rect.height / 2)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {/* Calendar content */}
    </motion.div>
  )
}
```

#### Mobile (Reanimated + Sensors)
```tsx
import { useAnimatedSensor, SensorType } from 'react-native-reanimated'

const Calendar3D = () => {
  const sensor = useAnimatedSensor(SensorType.ROTATION)
  
  const animatedStyle = useAnimatedStyle(() => {
    const { pitch, roll } = sensor.sensor.value
    return {
      transform: [
        { perspective: 1000 },
        { rotateX: `${pitch * 15}deg` },
        { rotateY: `${roll * 15}deg` },
      ],
    }
  })

  return (
    <Animated.View style={animatedStyle}>
      {/* Calendar content */}
    </Animated.View>
  )
}
```

---

## ⚙️ Configurazione Supabase

### Variabili d'Ambiente Necessarie
```env
# .env.local (per ogni app)
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxx...

# Per Expo (mobile)
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx...

# OAuth (da configurare su Supabase Dashboard)
# Google: Client ID e Secret
# Discord: Client ID e Secret
```

### Row Level Security (RLS)
```sql
-- Ogni utente vede solo i propri log
CREATE POLICY "Users can view own logs"
ON break_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own logs"
ON break_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own logs"
ON break_logs FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own logs"
ON break_logs FOR DELETE
USING (auth.uid() = user_id);
```

---

## 📝 Note

### Perché Supabase?
- Open source (self-hostabile)
- PostgreSQL nativo
- Auth integrata
- SDK JavaScript ottimo
- Realtime out-of-the-box
- Piano gratuito generoso

### Perché Monorepo?
- Condivisione tipi TypeScript
- DRY (Don't Repeat Yourself)
- Versioning unificato
- Deploy più semplice

### Considerazioni Self-Hosting Futuro
- Docker compose disponibile
- Richiede: PostgreSQL, GoTrue, PostgREST, Realtime
- Minimo 2GB RAM raccomandati
- Backup database importante

---

## ✅ Decisioni Confermate

| Domanda | Risposta |
|---------|----------|
| Autenticazione | Email + Google + Discord OAuth |
| Multi-device | Sì, sync automatico |
| Offline | ✅ Offline-first con sync |
| Privacy | Dati completamente privati |
| Animazioni | Premium (Moti + Reanimated + Framer) |
| Package Manager | pnpm |

---

## ❓ Domande Aperte

1. **Notifiche:** Vuoi reminder giornalieri tipo "Hai già temperato oggi?"?
2. **Target:** Pubblico principale (artisti, studenti, general)?
3. **Nome dominio:** Hai già un dominio per il sito?
4. **Branding:** Hai preferenze per logo/mascotte?

---

## 🔗 Risorse Utili

- [Supabase Docs](https://supabase.com/docs)
- [Expo Docs](https://docs.expo.dev)
- [PowerSync + Supabase](https://docs.powersync.com/integration-guides/supabase)
- [Moti Docs](https://moti.fyi)
- [Framer Motion](https://www.framer.com/motion/)
- [NativeWind](https://www.nativewind.dev/)

---

*Documento creato: 2026-01-11 | Ultimo aggiornamento: 2026-01-11*
