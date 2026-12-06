import type { GiveawayEvent } from '../types/event'
import type { Giveaway, GiveawayStatus } from '../types/giveaway'

export interface GiveawayRow {
  id: string
  post_url: string
  title: string
  description: string
  categories: string[]
  people_tags: string[]
  event_id: string | null
  image_url: string | null
  status: GiveawayStatus
  status_before_collected: Exclude<GiveawayStatus, 'collected'> | null
  is_favorite: boolean
  created_at: string
  updated_at: string
}

export interface EventRow {
  id: string
  name: string
  location: string | null
  start_date: string
  end_date: string
}

export function toGiveaway(row: GiveawayRow): Giveaway {
  return {
    id: row.id,
    postUrl: row.post_url,
    title: row.title,
    description: row.description,
    categories: row.categories,
    peopleTags: row.people_tags,
    eventId: row.event_id,
    imageUrl: row.image_url,
    status: row.status,
    statusBeforeCollected: row.status_before_collected ?? undefined,
    isFavorite: row.is_favorite,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function toGiveawayRow(g: Giveaway): GiveawayRow {
  return {
    id: g.id,
    post_url: g.postUrl,
    title: g.title,
    description: g.description,
    categories: g.categories,
    people_tags: g.peopleTags,
    event_id: g.eventId,
    image_url: g.imageUrl,
    status: g.status,
    status_before_collected: g.statusBeforeCollected ?? null,
    is_favorite: g.isFavorite,
    created_at: g.createdAt,
    updated_at: g.updatedAt,
  }
}

export function toEvent(row: EventRow): GiveawayEvent {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    startDate: row.start_date,
    endDate: row.end_date,
  }
}

export function toEventRow(e: GiveawayEvent): EventRow {
  return {
    id: e.id,
    name: e.name,
    location: e.location,
    start_date: e.startDate,
    end_date: e.endDate,
  }
}