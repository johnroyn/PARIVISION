<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'tasks' => $request->user()->tasks()->latest('id')->get(),
        ]);
    }

    // Looking tasks up through the user means nobody can open another user's task.
    public function show(Request $request, string $id)
    {
        return response()->json(['task' => $request->user()->tasks()->findOrFail($id)]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $task = $request->user()->tasks()->create($data + ['status' => 'pending']);

        return response()->json(['task' => $task], 201);
    }

    public function update(Request $request, string $id)
    {
        $task = $request->user()->tasks()->findOrFail($id);
        $task->update($request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'status' => ['sometimes', 'required', 'in:pending,done'],
        ]));

        return response()->json(['task' => $task]);
    }

    public function destroy(Request $request, string $id)
    {
        $request->user()->tasks()->findOrFail($id)->delete();

        return response()->json(['message' => 'Task deleted']);
    }
}
