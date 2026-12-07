use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;
use serde::Serialize;

use crate::models::{Task, TaskPolicy, TaskStatus, User};

#[laravel::query]
pub struct TaskFilters {
    pub status: Option<TaskStatus>,
}

#[laravel::input(fills = Task)]
#[validate(authenticated)]
pub struct StoreTask {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(max_length(2000))]
    pub description: Option<String>,
    #[serde(default)]
    pub status: TaskStatus,
}

#[laravel::input(fills = Task)]
#[validate(authenticated)]
pub struct UpdateTask {
    #[validate(required, max_length(255))]
    pub title: Sometimes<String>,
    #[validate(max_length(2000))]
    pub description: Sometimes<Option<String>>,
    pub status: Sometimes<TaskStatus>,
}

#[derive(Serialize)]
struct TaskCounts {
    total: u64,
    todo: u64,
    in_progress: u64,
    done: u64,
}

#[laravel::auth::page(home)]
pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<TaskFilters>,
) -> laravel::Result<Page> {
    let mut query = user.tasks();

    if let Some(status) = filters.status {
        query = query.filter(Task::status.eq(status));
    }

    let tasks = query
        .order_by(Task::created_at.desc())
        .order_by(Task::id.desc())
        .get()
        .await?;

    let counts = TaskCounts {
        total: user.tasks().count().await?,
        todo: user.tasks().filter(Task::status.eq(TaskStatus::Todo)).count().await?,
        in_progress: user
            .tasks()
            .filter(Task::status.eq(TaskStatus::InProgress))
            .count()
            .await?,
        done: user.tasks().filter(Task::status.eq(TaskStatus::Done)).count().await?,
    };

    Ok(inertia::render(
        "Tasks/Index",
        props! {
            tasks,
            counts,
            activeStatus => filters.status,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreTask>,
) -> laravel::Result<Redirect> {
    create!(Task { user: &user, ..input }).await?;

    inertia::flash("toast", "Task berhasil ditambahkan.")?;

    Ok(redirect!(index))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut task: Task,
    Valid(input): Valid<UpdateTask>,
) -> laravel::Result<Redirect> {
    user.authorize(TaskPolicy::update, &task).await?;

    update!(task { ..input }).await?;

    inertia::flash("toast", "Task berhasil diperbarui.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, task: Task) -> laravel::Result<Redirect> {
    user.authorize(TaskPolicy::delete, &task).await?;

    task.delete().await?;

    inertia::flash("toast", "Task berhasil dihapus.")?;

    Ok(redirect!(index))
}
