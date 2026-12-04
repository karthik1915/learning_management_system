import { Search } from './search'
import { UserMenu } from './user-menu'

type TopbarProps = {
  user: any
}

const Topbar = ({ user }: TopbarProps) => {
  return (
    <div className="flex items-center justify-between pt-4 px-4">
      <div></div>
      <div className="flex items-center justify-start gap-4">
        <Search />
        <UserMenu
          user={{
            name: user.name,
            email: user.email,
            avatarUrl: null,
            role: user.role,
          }}
        />
      </div>
    </div>
  )
}

export default Topbar
