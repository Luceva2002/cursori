"""Draws the pixel pack by hand: every cursor is a map of squares, 20 by 20, so each square is 2 px of the cursor.

    python3 tools/make_pixel.py [sheet.png]

Writes packs/pixel/*.png, packs/pixel/*@2x.png and packs/pixel/pack.json; with a path, also a sheet of the seven to look at.
A map is drawn with:  # the outline   . the white   o the shade   (space) nothing.
"""
import json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GRID = 20
INK = {'#': (17, 17, 20, 255), '.': (255, 255, 255, 255), 'o': (201, 204, 213, 255)}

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
#......o####
#...#..o#
#..# #..o#
#.#  #..o#
##    #..o#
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
#..##.........o#
#...#.........o#
 #............o#
  #...........o#
  #...........o#
   #.........oo#
   #.........o#
    #.......oo#
    #ooooooooo#
    ###########
"""

# the finger on its way down: one step, then two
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
#..#..........o#
#..#..........o#
#.............o#
 #............o#
 #............o#
  #...........o#
  #..........oo#
   #.........o#
   #........oo#
    #.......o#
    #ooooooo#
    #########
"""

GRABBING = """






    ## ## ## ##
   #..#..#..#..#
  ##..#..#..#..#
 #..#.........o#
 #..#.........o#
 #............o#
 #............o#
  #...........o#
  #..........oo#
   #.........o#
   #........oo#
    #.......o#
    #ooooooo#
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
 #..#.........o#
 #..#.........o#
 #............o#
 #............o#
  #...........o#
  #..........oo#
   #.........o#
   #........oo#
    #.......o#
    #ooooooo#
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
    image = Image.new('RGBA', (GRID, GRID), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, mark in enumerate(row):
            if mark in INK:
                assert x + shift[0] < GRID and y + shift[1] < GRID, 'the map does not fit the grid'
                image.putpixel((x + shift[0], y + shift[1]), INK[mark])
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
