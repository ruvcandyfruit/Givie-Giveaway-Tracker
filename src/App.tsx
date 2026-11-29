
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import PlaceholderPage from './pages/PlaceholderPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={
              <PlaceholderPage
                title="Home"
                description="Your little giveaway dashboard."
              />
            }
          />

          <Route
            path="/inbox"
            element={
              <PlaceholderPage
                title="Inbox"
                description="All your newly saved giveaways."
              />
            }
          />

          <Route
            path="/to-collect"
            element={
              <PlaceholderPage
                title="To Collect"
                description="Giveaways you are planning to collect."
              />
            }
          />

          <Route
            path="/progress"
            element={
              <PlaceholderPage
                title="Collection Progress"
                description="Keep track of your collection journey."
              />
            }
          />

          <Route
            path="/events"
            element={
              <PlaceholderPage
                title="Upcoming Events"
                description="Never miss an event or collection date."
              />
            }
          />

          <Route
            path="/favorites"
            element={
              <PlaceholderPage
                title="Favorites"
                description="Your favorite giveaways in one place."
              />
            }
          />

          <Route
            path="/people"
            element={
              <PlaceholderPage
                title="People Collection"
                description="Explore giveaways by people you follow."
              />
            }
          />

          <Route
            path="/collected"
            element={
              <PlaceholderPage
                title="Collected"
                description="Your lovely collected items."
              />
            }
          />

          <Route
            path="/expired"
            element={
              <PlaceholderPage
                title="Expired"
                description="Giveaways from past events."
              />
            }
          />

        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
