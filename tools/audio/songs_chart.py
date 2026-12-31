import importlib
import sys

import songs_d_score as score

for name in sys.argv[1:]:
    print(score.write(importlib.import_module(name).score()))
