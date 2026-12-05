from django.test import SimpleTestCase
from .services import spoiler_instruction, build_instructions


class SpoilerPromptTests(SimpleTestCase):
    def test_progress_boundary_is_explicit(self):
        text = spoiler_instruction('progress', 17)
        self.assertIn('episode 17', text)
        self.assertIn('after episode 17', text)

    def test_no_spoiler_mode_is_strict(self):
        text = spoiler_instruction('none', None)
        self.assertIn('strict no-spoiler', text.lower())

    def test_prompt_includes_selected_title(self):
        prompt = build_instructions(anime_title='Attack on Titan', synopsis='Humanity...', mode='progress', episode_limit=12)
        self.assertIn('Attack on Titan', prompt)
        self.assertIn('episode 12', prompt)
