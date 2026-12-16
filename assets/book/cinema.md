# Can we sit together?

Learn SQL joins by finding two seats at the cinema

## Three seats left

“Two for the seven o’clock, please. Can we sit together?”

You glance at the screen. Three seats left in row A. Three in row B. You reach for the button marked **Best available**, then pause. Which row would you pick?

Here is the seat map for our fictional cinema, turned sideways. Read down each column to see the six seats in that row. There are no aisles between them.

| Seat | Row A | Row B |
| ---: | --- | --- |
| 1 | Free | Taken |
| 2 | Taken | Taken |
| 3 | Free | Free |
| 4 | Taken | Free |
| 5 | Free | Free |
| 6 | Taken | Taken |

Run a finger down A. Each time you find a free seat, the next one is taken. In B your finger can slide straight from 3 to 5. You can offer 3 and 4, or 4 and 5.

You just did two different things. You found the empty seats. Then, for each one, you looked for an empty neighbour. The booking screen only needs to show the answer, but the person writing the query has to describe both steps.

There is a catch. The cinema keeps a list of seats and a list of tickets. Neither list contains the word *Free*.

If you know how to read a simple `SELECT`, you can build the query yourself. Start with a fresh SQLite database and run the SQL blocks in order in one session. You can also follow along on paper using the map above.

## What makes a seat unique?

A customer shows you a ticket. Your thumb covers the row letter. You can see the number 1. Which seat belongs to that customer?

Look back at the map. A1 is free and B1 is taken. A seat number is only useful once you know the row. For this single showing, the pair of values identifies one place in the room. In SQL we can make that pair a **composite primary key**.

```sql
CREATE TABLE seats (
  row_name TEXT NOT NULL,
  seat_no INTEGER NOT NULL,
  PRIMARY KEY (row_name, seat_no)
);

INSERT INTO seats VALUES
  ('A',1), ('A',2), ('A',3), ('A',4), ('A',5), ('A',6),
  ('B',1), ('B',2), ('B',3), ('B',4), ('B',5), ('B',6);

CREATE TABLE tickets (
  row_name TEXT NOT NULL,
  seat_no INTEGER NOT NULL,
  PRIMARY KEY (row_name, seat_no)
);

INSERT INTO tickets VALUES
  ('A',2), ('A',4), ('A',6),
  ('B',1), ('B',2), ('B',6);
```

The room has twelve seats. Six have tickets. The key on each table prevents a second entry for the same place in that table. For this exercise, every ticket refers to a real seat.

### Try a match by hand

Take ticket B1. Cover the letter again and look for the number 1 in the seat list. You find two candidates. Uncover the letter and only one survives. Those two comparisons are exactly the instructions we need to give the database.

## Where the empty seats appear

An **inner join** pairs rows that satisfy a condition. Here `s` is a short name for a seat and `t` for a ticket. Read the two lines starting with `ON` and `AND` as the test you just performed with your thumb.

```sql
SELECT s.row_name, s.seat_no
FROM seats AS s
INNER JOIN tickets AS t
  ON t.row_name = s.row_name
 AND t.seat_no = s.seat_no
ORDER BY s.row_name, s.seat_no;
```

You get A2, A4, A6, B1, B2 and B6. Every one is taken. A1 had no partner, so it disappeared from the result. How can we keep it in sight?

### Keep the whole room

A **left join** keeps every row from the table on the left, here `seats`. Where there is no match, SQL fills the ticket columns with `NULL`. Try the first three seats in row A.

```sql
SELECT s.seat_no, t.seat_no AS ticket_seat
FROM seats AS s
LEFT JOIN tickets AS t
  ON t.row_name = s.row_name
 AND t.seat_no = s.seat_no
WHERE s.row_name = 'A' AND s.seat_no <= 3
ORDER BY s.seat_no;
```

| seat_no | ticket_seat |
| ---: | ---: |
| 1 | NULL |
| 2 | 2 |
| 3 | NULL |

Some tools display a blank for `NULL`. We required a seat number on every ticket. That makes a missing ticket number here reliable evidence of an empty seat. We can now ask for all such seats.

## Find the seat next door

Give the free seats a name. A **view** stores a query so we can use its result like a table. Run these statements and check the six places against the map.

```sql
CREATE VIEW free_seats AS
SELECT s.row_name, s.seat_no
FROM seats AS s
LEFT JOIN tickets AS t
  ON t.row_name = s.row_name
 AND t.seat_no = s.seat_no
WHERE t.seat_no IS NULL;

SELECT * FROM free_seats ORDER BY row_name, seat_no;
```

You should see A1, A3, A5, B3, B4 and B5. Put one finger on A3 and a second on A4. A4 is missing from this list, so A3 cannot start a pair. Try B3 and B4. Both are there.

### One list, two fingers

A **self join** uses the same source twice. Here `l` is your left finger and `r` is your right. Plain `JOIN` means `INNER JOIN` here. Before you run the query, decide whether B5 will appear under `seat_one`, `seat_two`, or both.

```sql
SELECT l.row_name, l.seat_no AS seat_one,
       r.seat_no AS seat_two
FROM free_seats AS l
JOIN free_seats AS r
  ON r.row_name = l.row_name
 AND r.seat_no = l.seat_no + 1
ORDER BY l.row_name, l.seat_no;
```

B5 appears only on the right. It can sit beside B4, but it has no free neighbour at B6. Looking one step to the right also means we list each pair only once.

You can now offer B3 with B4, or B4 with B5. Just as the friends make up their minds, another couple arrives.

## Two choices, one sale

The second couple points at the screen. “If they take the first pair, can we have the other one?”

| Choice | First seat | Second seat |
| --- | --- | --- |
| First pair | B3 | B4 |
| Second pair | B4 | B5 |

Read across either row and you have a valid offer. Read down the table and you can spot the problem. B4 appears twice. Selling either pair takes the other off the menu.

### Change one ticket

A customer returns ticket B2. With a pencil, mark B2 free on your map. How many pairs will the query find now? How would you seat both couples?

Remove the returned ticket in your practice database.

```sql
DELETE FROM tickets WHERE row_name = 'B' AND seat_no = 2;
```

Run the final query from **Find the seat next door** again. The view reads the current tickets each time, so B2 now appears. You get three choices, B2 with B3, B3 with B4, and B4 with B5. Offer the outside pairs and both couples can sit together. Sell the middle pair first and the two seats left over are too far apart.

The question changed while you were standing at the counter. Finding every pair is a search. Choosing pairs that share no seats is an allocation decision. Our query supplies the options. It leaves that decision to you.

### Take the idea elsewhere

A music studio offers half hour slots starting at 10:00, 10:30 and 11:00 in the same room. A band needs a full hour. What would replace the row letter and the seat number?

Match on room and date, then look for a free slot starting thirty minutes later. The band can start at 10:00 or 10:30. Both choices use the 10:30 slot. Once again, the screen can show two choices and take just one booking.
