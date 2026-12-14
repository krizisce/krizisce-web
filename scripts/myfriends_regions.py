"""Navigation overlays for the three 600 × 600 MyFriends illustrations.

Local practices keep the contours supplied by the artwork. Each other movement
has a continuous band following its visible edges, including at the crossings.
The English and Slovene drawings have the same geometry.
"""

ABIDE = "prebivajmo-myfriends"
SOW = "sejmo-myfriends"
ROOT = "ukoreninimo-se-myfriends"

# Outer arc, exposed end, reversed inner arc, exposed start. The top movement
# changes which parts of the two lower rings are visible.
ABIDE_BAND = ("M198.7 393.2 A154 154 0 1 1 256.8 111.7 L234.6 117.4 "
              "Q224.5 120 226.9 130.2 L232.1 150.7 A108 108 0 1 0 221.2 338.1 "
              "Q205 363.5 198.7 393.2Z")
BANDS = {
    ABIDE: {
        SOW: ("M285.6 103.8 A157.2 157.2 0 1 1 385.8 325.3 "
              "C365.4 319.8 343.8 320.7 323.8 327.7 L314.2 324.4 "
              "Q340.5 278.5 336.3 226.8 A104.8 104.8 0 1 0 333.3 125.7 "
              "L326.1 104.6 Q321.7 91.8 308.7 96Z"),
        ROOT: ("M478.8 325.1 A157.2 157.2 0 1 1 203.5 402 Q238 395.9 267.4 375.1 "
               "A104.8 104.8 0 1 0 404.6 332.3 Q442 337.5 478.8 325.1Z"),
    },
    SOW: {
        ABIDE: ABIDE_BAND,
        ROOT: ("M480.9 327.6 A157.2 157.2 0 1 1 293 283.7 L284.2 309.7 "
               "Q281 319.7 290.8 323.1 L314.9 331.3 A104.8 104.8 0 1 0 412 336.3 "
               "Q447 339.7 480.9 327.6Z"),
    },
    ROOT: {
        ABIDE: ABIDE_BAND,
        SOW: ("M283.7 107.8 A157.2 157.2 0 1 1 482.9 320.2 Q459 292 427.6 278.3 "
              "A104.8 104.8 0 1 0 331.3 129.7 L323.1 105.6 Q320 96 309.7 99Z"),
    },
}

# Cover only the arrow seams on the inactive movements. Clip to the band so
# the labels, outer contours and adjacent movement remain unchanged.
SEAMS = {
    ABIDE: ("#f9f3e8", "M77.6 118 L75.6 148.4 Q75 154 81 154.6 L111 156.5 "
            "M29 302.3 L58.6 312.1 Q64 314 66 308.5 L75.5 280"),
    SOW: ("#bebbb4", "M440 14 L460.2 42.8 Q464 48 458.9 51 L431 71 "
          "M525 147.4 L553.1 169 Q558 173 561.4 168 L583 140 "
          "M479.6 261 L467.3 293.4 Q465.2 299 470.7 301 L503 313.2"),
    ROOT: ("#bebbb4", "M199 419.7 L224.8 443.7 Q229 448 233.2 443.3 L256 418.6 "
           "M321.2 522 L338.5 551.6 Q342 557 336.4 559.5 L306 577.5 "
           "M439 490.2 L472.6 482 Q478.2 480.4 479.7 486.3 L488 520"),
}


def movement_region(current, destination):
    band = BANDS[current][destination]
    color, seams = SEAMS[destination]
    name = "ring-" + destination
    overlay = (f'<clipPath id="clip-{name}"><use href="#{name}"/></clipPath>'
               f'<path clip-path="url(#clip-{name})" d="{seams}" fill="none" stroke="{color}" '
               'stroke-width="6" pointer-events="none" aria-hidden="true"/>')
    return overlay, f'<path id="{name}" d="{band}"/>'
