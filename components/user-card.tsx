import type { User } from "@/lib/models/user"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, Calendar, BookOpen } from "lucide-react"

interface UserCardProps {
  user: User
}

export function UserCard({ user }: UserCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "Student":
        return "bg-blue-100 text-blue-800"
      case "Faculty":
        return "bg-green-100 text-green-800"
      case "Staff":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{user.name}</CardTitle>
          <Badge className={getTypeColor(user.getUserType())}>{user.getUserType()}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" />
          <span>{user.email}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>Registered: {user.registrationDate.toLocaleDateString()}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          <span>
            Books borrowed: {user.borrowedBooks.length}/{user.getMaxBooksAllowed()}
          </span>
        </div>

        <div className="pt-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(user.borrowedBooks.length / user.getMaxBooksAllowed()) * 100}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
