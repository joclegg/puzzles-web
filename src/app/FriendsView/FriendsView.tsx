import { QrCode, UserMinus } from 'lucide-react'
import { useState } from 'react'

import { FriendsLeaderboard } from '@/app/FriendsLeaderboard/FriendsLeaderboard'
import { INVITE_URL } from '@/app/FriendsView/FriendsView.constants'
import { InviteQrCode } from '@/app/InviteQrCode/InviteQrCode'
import { MenuScreen } from '@/shared/screens/MenuScreen/MenuScreen'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import type { SupabaseClient } from '@supabase/supabase-js'

import type { SignInProvider } from '@/shared/sync/sync.types'
import { AccountButton } from '@/shared/sync/AccountButton/AccountButton'
import {
  MAX_CODE_LENGTH,
  MAX_NAME_LENGTH,
  MIN_CODE_LENGTH,
} from '@/shared/sync/friends.constants'
import { useFriends } from '@/shared/sync/friends.hooks'
import { Button } from '@/shared/ui/Button/Button'
import { BUTTON_VARIANT } from '@/shared/ui/Button/Button.constants'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { ShareButton } from '@/shared/ui/ShareButton/ShareButton'

export function FriendsView({
  client,
  invited,
  userId,
  email,
  onSignIn,
  onSendEmailLink,
  onVerifyEmailCode,
  onSignOut,
}: {
  client: SupabaseClient | null
  invited: boolean
  userId: string | null
  email: string | null
  onSignIn: (provider: SignInProvider) => void
  onSendEmailLink: (email: string) => Promise<boolean>
  onVerifyEmailCode: (entry: {
    email: string
    code: string
  }) => Promise<boolean>
  onSignOut: () => void
}) {
  const { profile, friends, loaded, saveName, addCode, removeFriend, newCode } =
    useFriends({ client, userId })
  const [name, setName] = useState<string | null>(null)
  const [showQr, setShowQr] = useState(false)
  const [code, setCode] = useState('')
  const shownName = name ?? profile?.name ?? ''
  const link = profile ? `${INVITE_URL}${profile.friendCode}` : null

  return (
    <MenuScreen accent={MENU_ACCENT.SUDOKU}>
      <ScreenHeader title="Friends" back={[]} />
      <div className="grid gap-5 pb-8 text-sm">
        {userId === null ? (
          <section className="grid gap-3">
            <p>
              {invited
                ? 'A friend wants to compare puzzle times with you.'
                : 'Compare daily puzzle times with your friends.'}{' '}
              Sign in to add friends. Only your friends see your name and daily
              times.
            </p>
            <div>
              <AccountButton
                email={email}
                onSignIn={onSignIn}
                onSendEmailLink={onSendEmailLink}
                onVerifyEmailCode={onVerifyEmailCode}
                onSignOut={onSignOut}
              />
            </div>
          </section>
        ) : (
          <>
            <FriendsLeaderboard
              client={client}
              userId={userId}
              friends={friends}
            />
            <form
              className="grid gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                void saveName(shownName).then((saved) => {
                  if (saved) setName(null)
                })
              }}
            >
              <label htmlFor="friends_name" className="font-semibold">
                Your name, as friends see it
              </label>
              <div className="flex gap-2">
                <input
                  id="friends_name"
                  data-testid="friends_name"
                  value={shownName}
                  maxLength={MAX_NAME_LENGTH}
                  onChange={(event) => setName(event.target.value)}
                  className="flex-1 rounded-lg border bg-background px-3 py-2"
                />
                <Button
                  type="submit"
                  disabled={
                    shownName.trim().length === 0 || shownName === profile?.name
                  }
                >
                  Save
                </Button>
              </div>
              {loaded && profile === null && (
                <p className="text-muted-foreground">
                  Choose a name to get your invite link.
                </p>
              )}
            </form>
            {link !== null && (
              <section className="grid gap-2">
                <h2 className="font-semibold">Invite friends</h2>
                <p className="text-muted-foreground">
                  Anyone who opens your link and signs in becomes your friend.
                </p>
                <div className="flex flex-wrap gap-2">
                  <ShareButton
                    label="Share invite link"
                    text={`Compare puzzle times with me\n${link}`}
                  />
                  <Button
                    variant={BUTTON_VARIANT.OUTLINE}
                    onClick={() => setShowQr(!showQr)}
                  >
                    <QrCode className="size-4" />
                    QR code
                  </Button>
                  <Button
                    variant={BUTTON_VARIANT.GHOST}
                    onClick={() => void newCode()}
                  >
                    New link
                  </Button>
                </div>
                {showQr && <InviteQrCode link={link} />}
              </section>
            )}
            <form
              className="grid gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                const entered = code
                setCode('')
                void addCode(entered)
              }}
            >
              <label htmlFor="friends_code" className="font-semibold">
                Add a friend by code
              </label>
              <div className="flex gap-2">
                <input
                  id="friends_code"
                  value={code}
                  maxLength={MAX_CODE_LENGTH}
                  onChange={(event) =>
                    setCode(
                      event.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, ''),
                    )
                  }
                  className="flex-1 rounded-lg border bg-background px-3 py-2"
                />
                <Button type="submit" disabled={code.length < MIN_CODE_LENGTH}>
                  Add
                </Button>
              </div>
            </form>
            <section className="grid gap-2">
              <h2 className="font-semibold">Your friends</h2>
              {!loaded ? (
                <p className="text-muted-foreground">Loading…</p>
              ) : friends.length === 0 ? (
                <p className="text-muted-foreground">
                  No friends yet. Share your invite link to add some.
                </p>
              ) : (
                <ul className="grid gap-1" data-testid="friends_list">
                  {friends.map((friend) => (
                    <li
                      key={friend.userId}
                      className="flex items-center gap-2 rounded-lg px-2 py-1"
                    >
                      <span className="flex-1 truncate">{friend.name}</span>
                      <Button
                        variant={BUTTON_VARIANT.GHOST}
                        aria-label={`Remove ${friend.name}`}
                        onClick={() => void removeFriend(friend.userId)}
                      >
                        <UserMinus className="size-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </MenuScreen>
  )
}
