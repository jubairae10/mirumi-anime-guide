from django.test import SimpleTestCase
from .kitsu import transform_anime


class KitsuTransformTests(SimpleTestCase):
    def test_transform_anime_normalizes_fields(self):
        resource = {
            'id':'42',
            'attributes': {
                'canonicalTitle':'Example Anime',
                'posterImage':{'original':'https://example.test/poster.jpg'},
                'coverImage':{'original':'https://example.test/cover.jpg'},
                'averageRating':'84.50',
                'episodeCount':24,
                'titles':{'ja_jp':'例'},
            },
            'relationships': {'categories': {'data':[{'type':'categories','id':'1'}]}},
        }
        included = [{'type':'categories','id':'1','attributes':{'title':'Action','slug':'action'}}]
        data = transform_anime(resource, included)
        self.assertEqual(data['id'], '42')
        self.assertEqual(data['title'], 'Example Anime')
        self.assertEqual(data['episode_count'], 24)
        self.assertEqual(data['categories'][0]['slug'], 'action')
