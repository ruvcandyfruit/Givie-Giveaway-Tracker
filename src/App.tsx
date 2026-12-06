import { BrowserRouter, Route, Routes } from 'react-router-dom'
import {
  Archive,
  CheckCircle2,
  Heart,
  Inbox,
  PackageCheck,
} from 'lucide-react'
import GiveawayProvider from './context/GiveawayProvider'
import MainLayout from './layouts/MainLayout'
import EventDetailPage from './pages/EventDetailPage'
import EventsPage from './pages/EventsPage'
import HomePage from './pages/HomePage'
import GiveawayListPage from './pages/GiveawayListPage'
import PlaceholderPage from './pages/PlaceholderPage'
import AuthGate from './components/auth/AuthGate'

function App() {
  return (
    <AuthGate>
    <GiveawayProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />

            <Route
              path="/inbox"
              element={
                <GiveawayListPage
                  title="Inbox"
                  description="Your newly saved giveaways, all in one place."
                  sectionTitle="All Inbox Items"
                  filter={(_, status) => status === 'inbox'}
                  summary={(n) =>
                    `${n} ${n === 1 ? 'giveaway' : 'giveaways'} saved in your Inbox`
                  }
                  emptyIcon={Inbox}
                  emptyTitle="Your Inbox is empty!"
                  emptyText="New giveaways you save will appear here."
                />
              }
            />

            <Route
              path="/to-collect"
              element={
                <GiveawayListPage
                  title="To Collect"
                  description="Don't forget to collect these giveaways!"
                  sectionTitle="Waiting to be collected"
                  filter={(_, status) => status === 'to-collect'}
                  sort={(a, b, getEvent) =>
                    (getEvent(a.eventId)?.endDate ?? '').localeCompare(
                      getEvent(b.eventId)?.endDate ?? '',
                    )
                  }
                  emptyIcon={CheckCircle2}
                  emptyTitle="All caught up!"
                  emptyText="You don't have any giveaways waiting to be collected."
                />
              }
            />

            <Route
              path="/collected"
              element={
                <GiveawayListPage
                  title="Collected"
                  description="Your lovely collected items."
                  sectionTitle="All Collected Items"
                  filter={(_, status) => status === 'collected'}
                  sort={(a, b) => b.updatedAt.localeCompare(a.updatedAt)}
                  emptyIcon={PackageCheck}
                  emptyTitle="Nothing collected yet"
                  emptyText="Tick a giveaway as collected and it will land here."
                />
              }
            />

            <Route
              path="/expired"
              element={
                <GiveawayListPage
                  title="Expired"
                  description="Giveaways from past events."
                  sectionTitle="Past Events"
                  filter={(_, status) => status === 'expired'}
                  emptyIcon={Archive}
                  emptyTitle="No expired giveaways"
                  emptyText="Giveaways whose events have ended will be kept here."
                />
              }
            />

            <Route
              path="/favorites"
              element={
                <GiveawayListPage
                  title="Favorites"
                  description="Your favorite giveaways in one place."
                  sectionTitle="All Favorites"
                  filter={(g) => g.isFavorite}
                  emptyIcon={Heart}
                  emptyTitle="No favorites yet"
                  emptyText="Tap the heart on a giveaway to keep it here."
                />
              }
            />

            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailPage />} />

            <Route
              path="/people"
              element={
                <PlaceholderPage
                  title="People Collection"
                  description="Explore giveaways by people you follow."
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </GiveawayProvider>
    </AuthGate>
  )
}

export default App