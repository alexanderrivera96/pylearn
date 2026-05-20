import json
from django.http import JsonResponse
from django.views.decorators.http import require_POST, require_GET
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import render


# ── Session key helpers ──────────────────────────────────────────────────────

SESSION_KEY = "pylearn_progress"


def get_progress(request):
    """Return the full progress dict from the session."""
    return request.session.get(SESSION_KEY, {})


def save_progress(request, progress):
    """Write the progress dict back to the session."""
    request.session[SESSION_KEY] = progress
    request.session.modified = True


# ── Views ────────────────────────────────────────────────────────────────────

@require_POST
def mark_complete(request):
    """
    POST /progress/mark-complete/
    Body: { exercise_id, chapter_slug }
    Marks an exercise as completed and unlocks the next difficulty.
    """
    try:
        data         = json.loads(request.body)
        exercise_id  = data.get("exercise_id", "").strip()
        chapter_slug = data.get("chapter_slug", "").strip()
    except (json.JSONDecodeError, AttributeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    if not exercise_id or not chapter_slug:
        return JsonResponse({"error": "Missing exercise_id or chapter_slug"}, status=400)

    progress = get_progress(request)

    chapter_progress = progress.setdefault(chapter_slug, {
        "completed": [],
        "unlocked":  ["easy"],   # Easy tier is always unlocked
    })

    if exercise_id not in chapter_progress["completed"]:
        chapter_progress["completed"].append(exercise_id)

    # Unlock next difficulty tier based on completions
    completed = chapter_progress["completed"]
    easy_done   = any(e.startswith("easy_")   for e in completed)
    medium_done = any(e.startswith("medium_") for e in completed)

    if easy_done   and "medium" not in chapter_progress["unlocked"]:
        chapter_progress["unlocked"].append("medium")
    if medium_done and "hard"   not in chapter_progress["unlocked"]:
        chapter_progress["unlocked"].append("hard")

    save_progress(request, progress)

    return JsonResponse({
        "ok":        True,
        "completed": chapter_progress["completed"],
        "unlocked":  chapter_progress["unlocked"],
    })


@require_GET
def progress_summary(request):
    """
    GET /progress/
    Show a summary of all completed chapters/exercises.
    """
    progress = get_progress(request)
    return render(request, "progress/summary.html", {"progress": progress})


@require_GET
def chapter_progress_api(request, chapter_slug):
    """
    GET /progress/api/<chapter_slug>/
    Returns JSON progress for a specific chapter.
    """
    progress = get_progress(request)
    chapter_progress = progress.get(chapter_slug, {
        "completed": [],
        "unlocked":  ["easy"],
    })
    return JsonResponse(chapter_progress)
