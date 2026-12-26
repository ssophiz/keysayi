"""Exhaustive pairs of presence patterns for up to 7 successful answers."""
from collections import defaultdict
from pathlib import Path
import json
import unittest
from stories import bounds, choose, render
from build import encode

class Stories(unittest.TestCase):
    def test_all_presence_patterns(self):
        total=0
        for n in range(1,8):
            seen=defaultdict(set)
            for a in range(1<<n):
                for b in range(1<<n):
                    seen[a.bit_count(),b.bit_count()].add((a&b).bit_count())
                    total+=1
            for (a,b),observed in seen.items():
                low,high=bounds(a,b,n)
                self.assertEqual(observed,set(range(low,high+1)))
        self.assertEqual(total,21844)

    def test_invalid_marginals(self):
        for args in [(-1,1,5),(2,6,5),(1,1,0),(True,2,5),(1,0.5,1)]:
            with self.assertRaises(ValueError): bounds(*args)

    def test_both_scenarios_can_be_first(self):
        q={'n':5,'counts':{'1Password':3,'Google 비밀번호 관리자':3,'1Password Family':2,'Proton Pass Family':2}}
        self.assertEqual(choose(q),'copy')
        q['counts']['1Password Family']=5
        q['counts']['Proton Pass Family']=4
        self.assertEqual(choose(q),'plan')

    def test_condition_for_no_results(self):
        q={'n':5,'counts':{},'week':'2026-12-20','excluded':1,'slug':'password-managers-families-ko'}
        html=render({'questions':{'family':q}},encode)
        self.assertIn('공식 문서에 따른 사례만',html)
        self.assertNotIn('최소 1건',html)
if __name__=='__main__':unittest.main()
