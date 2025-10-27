"use client"

import type { Book } from "@/lib/models/book"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, Calendar, User } from "lucide-react"

interface BookCardProps {
  book: Book
  onBorrow?: (bookId: string) => void
  onReturn?: (bookId: string) => void
  showActions?: boolean
  borrowedByCurrentUser?: boolean
}

export function BookCard({
  book,
  onBorrow,
  onReturn,
  showActions = true,
  borrowedByCurrentUser = false,
}: BookCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "TextBook":
        return "bg-blue-100 text-blue-800"
      case "Novel":
        return "bg-green-100 text-green-800"
      case "Reference":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg line-clamp-2">{book.title}</CardTitle>
          <Badge className={getTypeColor(book.getBookType())}>{book.getBookType()}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">by {book.author}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          <span>ISBN: {book.isbn}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>Max borrow: {book.getMaxBorrowDays()} days</span>
        </div>

        {!book.isAvailable && (
          <div className="flex items-center gap-2 text-sm text-red-600">
            <User className="h-4 w-4" />
            <span>Borrowed by: {book.borrowedBy}</span>
          </div>
        )}

        {book.getDaysOverdue() > 0 && <Badge variant="destructive">Overdue by {book.getDaysOverdue()} days</Badge>}

        <div className="flex items-center justify-between">
          <Badge variant={book.isAvailable ? "default" : "secondary"}>
            {book.isAvailable ? "Available" : "Borrowed"}
          </Badge>

          {showActions && (
            <div className="space-x-2">
              {book.isAvailable && onBorrow && (
                <Button size="sm" onClick={() => onBorrow(book.id)}>
                  Borrow
                </Button>
              )}
              {borrowedByCurrentUser && onReturn && (
                <Button size="sm" variant="outline" onClick={() => onReturn(book.id)}>
                  Return
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
