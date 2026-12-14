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


def movement_region(current, destination):
    """Use one transparent hit area across the arrows in the original artwork."""
    band = BANDS[current][destination]
    return f'<path id="ring-{destination}" d="{band}"/>'
