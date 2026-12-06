import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Users } from 'lucide-react'
import GiveawayListPage from './GiveawayListPage'
import { useGiveaways } from '../context/useGiveaways'
import { countTags, hasTag } from '../utils/tags'

const tileColors = [
  'bg-givie-lilac',
  'bg-givie-mint',
  'bg-givie-pink',
  'bg-givie-butter',
  'bg-givie-light-blue',
]

function PeoplePage() {
  const [params] = useSearchParams()
  const tag = params.get('tag')

  if (tag) return <PersonView tag={tag} />

  return <PeopleGrid />
}

function PeopleGrid() {
  const { giveaways } = useGiveaways()
  const people = countTags(giveaways, (g) => g.peopleTags)

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:space-y-6 sm:p-8">
      <header>
        <h1 className="text-2xl font-bold text-givie-navy sm:text-3xl">
          People Collection
        </h1>
        <p className="mt-1 text-sm text-givie-muted">
          Explore giveaways by the people you tag.
        </p>
      </header>

      {people.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {people.map((person, index) => (
            <li key={person.name}>
              <Link
                to={`/people?tag=${encodeURIComponent(person.name)}`}
                className={`block rounded-2xl p-4 transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue ${
                  tileColors[index % tileColors.length]
                }`}
              >
                <p className="truncate text-base font-semibold text-givie-navy">
                  {person.name}
                </p>
                <p className="mt-1 text-xs text-givie-muted">
                  {person.count} {person.count === 1 ? 'giveaway' : 'giveaways'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-givie-blue/30 bg-white/60 p-8 text-center">
          <Users size={32} className="mx-auto text-givie-blue" />
          <p className="mt-3 text-sm font-semibold text-givie-navy">
            No people yet
          </p>
          <p className="mt-1 text-xs text-givie-muted">
            Add a person to a giveaway from its Edit screen and they’ll show up
            here.
          </p>
        </div>
      )}
    </div>
  )
}

function PersonView({ tag }: { tag: string }) {
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-8 sm:pt-8">
        <Link
          to="/people"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-givie-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-givie-blue"
        >
          <ArrowLeft size={16} />
          All people
        </Link>
      </div>

      <GiveawayListPage
        title={tag}
        description="Every giveaway tagged with this person, in any status."
        sectionTitle="Giveaways"
        filter={(g) => hasTag(g.peopleTags, tag)}
        allowStatusFilter
        emptyIcon={Users}
        emptyTitle="No giveaways with this tag"
        emptyText="Add this person to a giveaway from its Edit screen."
      />
    </>
  )
}

export default PeoplePage