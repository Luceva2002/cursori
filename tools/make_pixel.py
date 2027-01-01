"""Draws the pixel pack by hand: every cursor is a map of squares, 20 by 20, so each square is 2 px of the cursor.

    python3 tools/make_pixel.py [sheet.png]

Writes packs/pixel/*.png, packs/pixel/*@2x.png and packs/pixel/pack.json; with a path, also a sheet of the seven to look at.
A map is drawn with:  # the outline   . the inside   (space) nothing.
The inside is bevelled like a button of an old desktop: lit from the top left, in shade at the bottom right, so the cursor
reads as a solid thing on a white page and on a black one.
"""
import json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GRID = 20
OUTLINE, LIGHT, BODY, SHADE = (21, 21, 26, 255), (255, 255, 255, 255), (214, 217, 225, 255), (160, 166, 181, 255)

# each: (map, column and row of the square that points, how far the map sits from the left and the top)
ARROW = """
#
##
#.#
#..#
#...#
#....#
#.....#
#......#
#.......#
#........#
#.........#
#.......####
#...#...#
#..# #...#
#.#  #...#
##    #...#
       #..#
        ##
"""

POINTER = """
     ##
    #..#
    #..#
    #..#
    #..#
    #..###
    #..#..###
    #..#..#..##
    #..#..#..#.#
 ## #..#..#..#.#
#..##..........#
#...#..........#
 #.............#
  #............#
  #............#
   #...........#
   #..........#
    #.........#
    #.........#
    ###########
"""

# the finger .n its way d.wn: .ne step, then tw.
PRESS_1 = POINTER.replace("     ##\n    #..#\n    #..#\n", "\n\n     ##\n", 1)
PRESS_2 = POINTER.replace("     ##\n    #..#\n    #..#\n    #..#\n    #..#\n", "\n\n\n\n     ##\n", 1)

GRAB = """
       ##
    ###..###
   #..#..#..###
   #..#..#..#..#
   #..#..#..#..#
   #..#..#..#..#
   #..#..#..#..#
 ###..#..#..#..#
#..#...........#
#..#...........#
#..............#
 #.............#
 #.............#
  #............#
  #............#
   #..........#
   #..........#
    #........#
    #.......#
    #########
"""

GRABBING = """






    ## ## ## ##
   #..#..#..#..#
  ##..#..#..#..#
 #..#..........#
 #..#..........#
 #.............#
 #.............#
  #............#
  #............#
   #..........#
   #..........#
    #........#
    #.......#
    #########
"""

RUDE = """
       ##
      #..#
      #..#
      #..#
      #..#
      #..#
    ###..### ##
   #..#..#..#..#
  ##..#..#..#..#
 #..#..........#
 #..#..........#
 #.............#
 #.............#
  #............#
  #............#
   #..........#
   #..........#
    #........#
    #.......#
    #########
"""

CURSORS = {
    'arrow': (ARROW, (0, 0), (2, 1)),
    'pointer': (POINTER, (5, 0), (2, 0)),
    'press-1': (PRESS_1, (5, 0), (2, 0)),
    'press-2': (PRESS_2, (5, 0), (2, 0)),
    'grab': (GRAB, (8, 11), (2, 0)),
    'grabbing': (GRABBING, (8, 11), (2, 0)),
    'rude': (RUDE, (7, 0), (2, 0)),
}


def draw(text, shift):
    rows = text[1:].rstrip('\n').split('\n')
    at = lambda x, y: rows[y][x] if 0 <= y < len(rows) and 0 <= x < len(rows[y]) else ' '
    image = Image.new('RGBA', (GRID, GRID), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, mark in enumerate(row):
            if mark == ' ':
                continue
            assert x + shift[0] < GRID and y + shift[1] < GRID, 'the map does not fit the grid'
            if mark == '#':
                ink = OUTLINE
            elif at(x - 1, y) != '.' or at(x, y - 1) != '.':
                ink = LIGHT  # the edges that face the light
            elif at(x + 1, y) != '.' or at(x, y + 1) != '.':
                ink = SHADE  # the edges that turn away from it
            else:
                ink = BODY
            image.putpixel((x + shift[0], y + shift[1]), ink)
    return image


def main():
    folder = ROOT / 'packs' / 'pixel'
    spots = {}
    small = {}
    for name, (text, point, shift) in CURSORS.items():
        image = draw(text, shift)
        small[name] = image
        image.resize((40, 40), Image.NEAREST).save(folder / f'{name}.png')
        image.resize((80, 80), Image.NEAREST).save(folder / f'{name}@2x.png')
        # the middle of the square that points, in the 40 px of the cursor
        spots[name] = [(point[0] + shift[0]) * 2 + 1, (point[1] + shift[1]) * 2 + 1]
    (folder / 'pack.json').write_text(json.dumps({'name': 'pixel', 'size': 40, 'hotspots': spots}, indent=2) + '\n')
    if len(sys.argv) > 1:
        cell = 12
        sheet = Image.new('RGBA', ((GRID * cell + 24) * len(small) + 24, GRID * cell + 48), (30, 30, 34, 255))
        for index, image in enumerate(small.values()):
            big = image.resize((GRID * cell, GRID * cell), Image.NEAREST)
            sheet.paste(big, (24 + index * (GRID * cell + 24), 24), big)
        sheet.save(sys.argv[1])


main()
