"""Generate fact-bounded introductory-video materials for Dozer.

The referenced issue requests a published video, not a code change. This module
prepares narration, a shot list, and subtitles from the facts supplied with the
issue; it does not claim or publish a bounty submission.
"""

from __future__ import annotations

import argparse
import sys
import unittest
from dataclasses import dataclass
from unittest import mock


ISSUE_URL = "https://github.com/getdozer/dozer/issues/1631"
REPOSITORY_URL = "https://github.com/getdozer/dozer"
GETTING_STARTED_VIDEO_URL = "https://youtu.be/pVfyMfNrlD4"


@dataclass(frozen=True)
class Scene:
    start: int
    end: int
    title: str
    narration: str
    visual: str


SCENES = (
    Scene(
        0,
        12,
        "An introduction to Dozer",
        "What if an application could get data where it needs it with less waiting? "
        "This is Dozer, an open-source project for developers building data-driven apps.",
        "Show the Dozer name, then the public repository page.",
    ),
    Scene(
        12,
        27,
        "What Dozer is",
        "The project describes Dozer as a rapid, low-latency cache. "
        "This video introduces the project and demonstrates a real workflow.",
        "Show the repository and the issue's Getting Started video as a reference.",
    ),
    Scene(
        27,
        43,
        "Where it may fit",
        "The project suggests speeding up database queries and building real-time data "
        "apps as use cases. A React and PostgreSQL stack is one example mentioned "
        "in the project description.",
        "Show cards naming the suggested use cases; do not imply measured performance "
        "or a verified integration.",
    ),
    Scene(
        43,
        68,
        "Compact demo",
        "Now let's look at Dozer in action. Follow the project's Getting Started "
        "material, show the actual steps and output on screen, and explain what "
        "each step does.",
        "Record a real run of the Getting Started workflow. Narrate only commands "
        "and results visible in the recording; do not fabricate setup steps or results.",
    ),
    Scene(
        68,
        80,
        "Explore the project",
        "To learn more, visit the public Dozer repository and its Getting Started "
        "video. The repository is the place to explore the project for yourself.",
        f"Show {REPOSITORY_URL} and {GETTING_STARTED_VIDEO_URL}.",
    ),
    Scene(
        80,
        90,
        "Closing",
        "If this introduction was useful, share it with another developer exploring "
        "data-driven applications. Thanks for watching.",
        "Close on the project name and public repository URL.",
    ),
)


def format_srt_timestamp(seconds: int) -> str:
    """Format whole seconds as an SRT timestamp."""
    hours, remainder = divmod(seconds, 3600)
    minutes, whole_seconds = divmod(remainder, 60)
    return f"{hours:02}:{minutes:02}:{whole_seconds:02},000"


def render_script() -> str:
    """Return narration and a shot list for recording."""
    sections = ["Dozer introductory video — narration and shot list", ""]
    for index, scene in enumerate(SCENES, start=1):
        sections.extend(
            (
                f"{index}. {scene.title} ({scene.start}s–{scene.end}s)",
                f"Narration: {scene.narration}",
                f"Visual: {scene.visual}",
                "",
            )
        )
    sections.extend(
        (
            "Reference sources:",
            f"Issue and acceptance criteria: {ISSUE_URL}",
            f"Public repository: {REPOSITORY_URL}",
            f"Getting Started video: {GETTING_STARTED_VIDEO_URL}",
        )
    )
    return "\n".join(sections)


def render_srt() -> str:
    """Return subtitle cues timed to the storyboard."""
    cues = []
    for index, scene in enumerate(SCENES, start=1):
        cues.extend(
            (
                str(index),
                f"{format_srt_timestamp(scene.start)} --> "
                f"{format_srt_timestamp(scene.end)}",
                scene.narration,
                "",
            )
        )
    return "\n".join(cues)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    output = parser.add_mutually_exclusive_group(required=True)
    output.add_argument("--script", action="store_true", help="print narration and shot list")
    output.add_argument("--srt", action="store_true", help="print subtitle cues")
    args = parser.parse_args(argv)
    print(render_script() if args.script else render_srt())
    return 0


class VideoMaterialsTests(unittest.TestCase):
    def test_storyboard_is_ordered_and_has_positive_durations(self) -> None:
        self.assertTrue(SCENES)
        for previous, current in zip(SCENES, SCENES[1:]):
            self.assertEqual(previous.end, current.start)
        self.assertTrue(all(scene.end > scene.start for scene in SCENES))

    def test_script_uses_only_the_supplied_project_references(self) -> None:
        script = render_script()
        self.assertIn(ISSUE_URL, script)
        self.assertIn(REPOSITORY_URL, script)
        self.assertIn(GETTING_STARTED_VIDEO_URL, script)
        self.assertIn("rapid, low-latency cache", script)
        self.assertIn("do not imply measured performance", script)

    def test_srt_is_well_formed_and_covers_all_scenes(self) -> None:
        cues = render_srt().strip().split("\n\n")
        self.assertEqual(len(cues), len(SCENES))
        for index, cue in enumerate(cues, start=1):
            lines = cue.splitlines()
            self.assertEqual(lines[0], str(index))
            self.assertIn(" --> ", lines[1])
            self.assertTrue(lines[2])

    def test_cli_renders_script_without_network_access(self) -> None:
        with (
            mock.patch("builtins.print") as print_mock,
            mock.patch(
                "urllib.request.urlopen",
                side_effect=AssertionError("network call"),
            ),
        ):
            result = main(["--script"])

        self.assertEqual(result, 0)
        print_mock.assert_called_once_with(render_script())


if __name__ == "__main__":
    if len(sys.argv) == 1:
        unittest.main()
    else:
        raise SystemExit(main())