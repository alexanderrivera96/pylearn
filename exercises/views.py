import json
from pathlib import Path
from django.shortcuts import render
from django.http import Http404, JsonResponse
from django.conf import settings


def exercise_detail(request, chapter_slug, exercise_id):
    """Load a single exercise JSON and render it."""
    ex_path = (
        Path(settings.CONTENT_DIR) / 'chapters' / chapter_slug / 'exercises' / f'{exercise_id}.json'
    )
    if not ex_path.exists():
        raise Http404(f"Exercise {exercise_id} not found in {chapter_slug}.")

    with open(ex_path, 'r', encoding='utf-8') as f:
        exercise = json.load(f)

    return render(request, 'exercises/exercise_detail.html', {
        'exercise':     exercise,
        'chapter_slug': chapter_slug,
    })
