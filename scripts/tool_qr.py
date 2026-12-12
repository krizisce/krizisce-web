"""Render short tool URLs as QR codes using byte mode and version 4-L."""
from itertools import chain, cycle, islice

SIZE = 33
DATA_BYTES = 80
PARITY_BYTES = 20


def bits(number, length):
    return [(number >> shift) & 1 for shift in range(length - 1, -1, -1)]


def multiply(left, right):
    product = 0
    while right:
        if right & 1:
            product ^= left
        right >>= 1
        left <<= 1
        if left & 256:
            left ^= 0x11D
    return product


def codewords(url):
    payload = url.encode("ascii")
    if len(payload) > DATA_BYTES - 2:
        raise ValueError(f"URL exceeds QR code capacity: {url}")
    stream = bits(4, 4) + bits(len(payload), 8)
    stream.extend(chain.from_iterable(bits(byte, 8) for byte in payload))
    stream.extend([0] * 4)
    data = [int("".join(map(str, stream[i:i + 8])), 2) for i in range(0, len(stream), 8)]
    data.extend(islice(cycle((0xEC, 0x11)), DATA_BYTES - len(data)))

    # Version 4-L uses a single Reed–Solomon block.
    divisor = [0] * (PARITY_BYTES - 1) + [1]
    root = 1
    for _ in range(PARITY_BYTES):
        divisor = [
            multiply(coefficient, root) ^ next_coefficient
            for coefficient, next_coefficient in zip(divisor, divisor[1:] + [0])
        ]
        root = multiply(root, 2)
    parity = [0] * PARITY_BYTES
    for byte in data:
        factor = byte ^ parity[0]
        parity = [
            coefficient ^ multiply(term, factor)
            for coefficient, term in zip(parity[1:] + [0], divisor)
        ]
    return chain(chain.from_iterable(bits(byte, 8) for byte in data + parity), [0] * 7)


def matrix(url):
    modules = [[None] * SIZE for _ in range(SIZE)]
    for i in range(SIZE):
        modules[6][i] = modules[i][6] = i % 2 == 0
    for cx, cy in ((3, 3), (SIZE - 4, 3), (3, SIZE - 4)):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < SIZE and 0 <= y < SIZE:
                    modules[y][x] = max(abs(dx), abs(dy)) not in (2, 4)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            modules[26 + dy][26 + dx] = max(abs(dx), abs(dy)) != 1

    # The format word encodes error correction level L and mask pattern 0.
    format_bits = bits(0x77C4, 15)[::-1]
    first = (
        [(8, i) for i in range(6)] + [(8, 7), (8, 8), (7, 8)]
        + [(i, 8) for i in range(5, -1, -1)]
    )
    second = (
        [(SIZE - 1 - i, 8) for i in range(8)]
        + [(8, SIZE - 7 + i) for i in range(7)]
    )
    for positions in (first, second):
        for (x, y), bit in zip(positions, format_bits):
            modules[y][x] = bit
    modules[SIZE - 8][8] = 1

    data = codewords(url)
    for column in range(SIZE - 1, 0, -2):
        right = column - 1 if column <= 6 else column
        rows = range(SIZE - 1, -1, -1) if (right + 1) & 2 == 0 else range(SIZE)
        for y in rows:
            for x in (right, right - 1):
                if modules[y][x] is None:
                    modules[y][x] = next(data) ^ ((x + y) % 2 == 0)
    return modules


def svg(url):
    # Four empty modules on each side form the QR quiet zone.
    path = "".join(
        f"M{x + 4} {y + 4}h1v1h-1z"
        for y, row in enumerate(matrix(url))
        for x, dark in enumerate(row)
        if dark
    )
    extent = SIZE + 8
    return (
        f'<svg viewBox="0 0 {extent} {extent}" aria-hidden="true" shape-rendering="crispEdges">'
        f'<path d="M0 0h{extent}v{extent}H0z" fill="#F9F3E7"/>'
        f'<path d="{path}" fill="#062541"/></svg>'
    )
