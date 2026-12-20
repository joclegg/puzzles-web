import type { SupabaseClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'

import { readStored, replaceStored } from '@/shared/storage/storage.functions'
import {
  createSupabase,
  hasStoredSession,
} from '@/shared/sync/client.functions'
import {
  FRIEND_CODE_KEY,
  FRIEND_COUNT_KEY,
  FRIENDS_CHANGED_EVENT,
  MY_CODE_KEY,
  FILLED_KEY,
  UPLOADED_KEY,
} from '@/shared/sync/friends.constants'
import {
  leaderboardTabs,
  rankTimes,
  resultKey,
  resultRows,
} from '@/shared/sync/friends.functions'
import type {
  Friend,
  FriendTime,
  LeaderboardTab,
  Profile,
} from '@/shared/sync/friends.types'
import { SYNCED_GAMES } from '@/shared/sync/sync.constants'

export async function pushResults(client: SupabaseClient): Promise<boolean> {
  const uploaded = readStored<string[]>({ key: UPLOADED_KEY, fallback: [] })
  const saves = Object.fromEntries(
    SYNCED_GAMES.map((game) => [
      game,
      readStored<Record<string, unknown>[]>({
        key: `${game}.games`,
        fallback: [],
      }),
    ]),
  )
  const rows = resultRows({ saves, uploaded })
  if (rows.length > 0) {
    const { error } = await client.from('results').upsert(rows, {
      onConflict: 'user_id,game,puzzle_id',
      ignoreDuplicates: true,
    })
    if (error !== null) return false
    replaceStored({
      key: UPLOADED_KEY,
      value: [...uploaded, ...rows.map(resultKey)],
    })
    window.dispatchEvent(new Event(FRIENDS_CHANGED_EVENT))
  }
  const filled = readStored<string[]>({ key: FILLED_KEY, fallback: [] })
  const fills = resultRows({ saves, uploaded: filled })
  if (fills.length > 0) {
    const { error } = await client.rpc('fill_results', { rows: fills })
    if (error !== null) return false
    replaceStored({
      key: FILLED_KEY,
      value: [...filled, ...fills.map(resultKey)],
    })
  }
  return addPendingFriend(client)
}

export function useFriends({
  client,
  userId,
}: {
  client: SupabaseClient | null
  userId: string | null
}) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [friends, setFriends] = useState<Friend[]>([])
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(
    () =>
      userId === null || client === null
        ? Promise.resolve()
        : fetchFriends({ client, userId }).then((found) => {
            replaceStored({
              key: MY_CODE_KEY,
              value: found.profile?.friendCode ?? null,
            })
            replaceStored({
              key: FRIEND_COUNT_KEY,
              value: found.friends.length,
            })
            setProfile(found.profile)
            setFriends(found.friends)
            setLoaded(true)
          }),
    [client, userId],
  )

  useEffect(() => {
    void refresh()
    window.addEventListener(FRIENDS_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(FRIENDS_CHANGED_EVENT, refresh)
  }, [refresh])

  const saveName = useCallback(
    async (name: string) => {
      if (client === null) return false
      const trimmed = name.trim()
      const { error } = profile
        ? await client
            .from('profiles')
            .update({ display_name: trimmed })
            .eq('user_id', userId)
        : await client.from('profiles').insert({ display_name: trimmed })
      if (error === null) {
        await addPendingFriend(client)
        await refresh()
      }
      return error === null
    },
    [client, profile, refresh, userId],
  )

  const removeFriend = useCallback(
    async (friend: string) => {
      if (client === null) return
      await client.rpc('remove_friend', { friend })
      await refresh()
    },
    [client, refresh],
  )

  const addCode = useCallback(
    async (code: string) => {
      if (client === null) return
      replaceStored({ key: FRIEND_CODE_KEY, value: code.toUpperCase() })
      await addPendingFriend(client)
      await refresh()
    },
    [client, refresh],
  )

  const newCode = useCallback(async () => {
    if (client === null) return
    await client.rpc('new_friend_code')
    await refresh()
  }, [client, refresh])

  return {
    profile,
    friends,
    loaded,
    saveName,
    addCode,
    removeFriend,
    newCode,
  }
}

export function useFriendTimes({
  game,
  route,
  puzzleId,
}: {
  game: string
  route: string
  puzzleId: string | null
}): { times: FriendTime[]; waiting: string[] } | null {
  const [result, setResult] = useState<{
    times: FriendTime[]
    waiting: string[]
  } | null>(null)

  useEffect(() => {
    if (puzzleId === null || !hasStoredSession()) return
    let active = true
    async function load() {
      const client = await createSupabase()
      const { data: session } = await client.auth.getSession()
      const me = session.session?.user.id
      if (me === undefined) return
      const { data: rows } = await client
        .from('results')
        .select('user_id, time_ms, moves, hints, mistakes, retries')
        .eq('game', game)
        .eq('puzzle_id', puzzleId)
      if (!rows || !active) return
      const { data: profiles } = await client
        .from('profiles')
        .select('user_id, display_name')
      const names = new Map(
        (profiles ?? []).map((row) => [
          row.user_id as string,
          row.display_name as string,
        ]),
      )
      if (!active) return
      replaceStored({
        key: FRIEND_COUNT_KEY,
        value: (profiles ?? []).filter((row) => row.user_id !== me).length,
      })
      const played = new Set(rows.map((row) => row.user_id as string))
      setResult({
        waiting: (profiles ?? [])
          .filter(
            (row) => row.user_id !== me && !played.has(row.user_id as string),
          )
          .map((row) => row.display_name as string)
          .sort((a, b) => a.localeCompare(b)),
        times: rankTimes({
          route,
          times: rows.map((row) => ({
            userId: row.user_id as string,
            name:
              row.user_id === me
                ? 'You'
                : (names.get(row.user_id as string) ?? 'Friend'),
            ms: row.time_ms as number,
            moves: row.moves as number | null,
            hints: row.hints as number | null,
            mistakes: row.mistakes as number | null,
            retries: row.retries as number | null,
            isMe: row.user_id === me,
          })),
        }),
      })
    }
    void load()
    window.addEventListener(FRIENDS_CHANGED_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(FRIENDS_CHANGED_EVENT, load)
    }
  }, [game, route, puzzleId])

  return result
}

export function useLeaderboard({
  client,
  userId,
  friends,
  game,
  route,
  date,
}: {
  client: SupabaseClient | null
  userId: string | null
  friends: readonly Friend[]
  game: string
  route: string
  date: string
}): { key: string; tabs: LeaderboardTab[] } | null {
  const [board, setBoard] = useState<{
    key: string
    tabs: LeaderboardTab[]
  } | null>(null)

  useEffect(() => {
    if (client === null || userId === null) return
    const signedIn = client
    let active = true
    const key = `${game}/${date}`
    const names = new Map(friends.map((friend) => [friend.userId, friend.name]))
    async function load() {
      const { data: rows } = await signedIn
        .from('results')
        .select('user_id, puzzle_id, time_ms, moves, hints, mistakes, retries')
        .eq('game', game)
        .like('puzzle_id', `daily%${date}%`)
      if (!rows || !active) return
      setBoard({
        key,
        tabs: leaderboardTabs({
          route,
          rows: rows.map((row) => ({
            puzzleId: row.puzzle_id as string,
            time: {
              userId: row.user_id as string,
              name:
                row.user_id === userId
                  ? 'You'
                  : (names.get(row.user_id as string) ?? 'Friend'),
              ms: row.time_ms as number,
              moves: row.moves as number | null,
              hints: row.hints as number | null,
              mistakes: row.mistakes as number | null,
              retries: row.retries as number | null,
              isMe: row.user_id === userId,
            },
          })),
        }),
      })
    }
    void load()
    window.addEventListener(FRIENDS_CHANGED_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(FRIENDS_CHANGED_EVENT, load)
    }
  }, [client, userId, friends, game, route, date])

  return board
}

async function addPendingFriend(client: SupabaseClient): Promise<boolean> {
  const code = readStored<string | null>({
    key: FRIEND_CODE_KEY,
    fallback: null,
  })
  if (code === null) return true
  const { error } = await client.rpc('add_friend', { code })
  if (error !== null) return false
  replaceStored({ key: FRIEND_CODE_KEY, value: null })
  window.dispatchEvent(new Event(FRIENDS_CHANGED_EVENT))
  return true
}

async function fetchFriends({
  client,
  userId,
}: {
  client: SupabaseClient
  userId: string
}): Promise<{ profile: Profile | null; friends: Friend[] }> {
  const [{ data: mine }, { data: links }] = await Promise.all([
    client
      .from('profiles')
      .select('display_name, friend_code')
      .eq('user_id', userId)
      .maybeSingle(),
    client.from('friendships').select('friend_id'),
  ])
  const ids = (links ?? []).map((row) => row.friend_id as string)
  const { data: others } =
    ids.length === 0
      ? { data: [] }
      : await client
          .from('profiles')
          .select('user_id, display_name')
          .in('user_id', ids)
  return {
    profile: mine
      ? {
          name: mine.display_name as string,
          friendCode: mine.friend_code as string,
        }
      : null,
    friends: (others ?? [])
      .map((row) => ({
        userId: row.user_id as string,
        name: row.display_name as string,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  }
}
