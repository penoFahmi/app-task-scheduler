use app::models::{Task, TaskStatus, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_from_tasks(app: Application) {
    app.get("/tasks").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_only_see_their_own_tasks_and_can_filter_by_status(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other_user = User::factory().create().await?;

    create!(Task::factory() {
        user: &user,
        title: "Belajar Ownership",
        status: TaskStatus::Todo,
    })
    .await?;

    create!(Task::factory() {
        user: &user,
        title: "Setup MySQL",
        status: TaskStatus::Done,
    })
    .await?;

    create!(Task::factory() {
        user: &other_user,
        title: "Task Milik Orang Lain",
        status: TaskStatus::Todo,
    })
    .await?;

    app.get("/tasks")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Tasks/Index")
        .has_count("tasks", 2)
        .equals("counts.total", 2)
        .equals("counts.todo", 1)
        .equals("counts.done", 1);

    app.get("/tasks?status=done")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Tasks/Index")
        .has_count("tasks", 1)
        .equals("activeStatus", "done")
        .first("tasks", |task| {
            task.equals("title", "Setup MySQL").equals("status", "done").etc()
        });

    Ok(())
}

#[laravel::test]
async fn users_can_create_a_task(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/tasks")
        .acting_as(&user)
        .form([
            ("title", "Buat CRUD di Rust"),
            ("description", "Pakai migration dan model"),
            ("status", "in_progress"),
        ])
        .await
        .assert_redirect_to("/tasks");

    app.assert_database_has(
        "tasks",
        json!({
            "user_id": user.id,
            "title": "Buat CRUD di Rust",
            "description": "Pakai migration dan model",
            "status": "in_progress",
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn creating_a_task_requires_a_title(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/tasks")
        .acting_as(&user)
        .form([("title", ""), ("status", "todo")])
        .await
        .assert_invalid(&["title"]);

    app.assert_database_count("tasks", 0).await;

    Ok(())
}

#[laravel::test]
async fn users_can_update_their_own_task(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let task = create!(Task::factory() {
        user: &user,
        title: "Judul Lama",
        status: TaskStatus::Todo,
    })
    .await?;

    app.patch(format!("/tasks/{}", task.id))
        .acting_as(&user)
        .form([("status", "done")])
        .await
        .assert_redirect_to("/tasks");

    app.assert_database_has(
        "tasks",
        json!({
            "id": task.id,
            "title": "Judul Lama",
            "status": "done",
        }),
    )
    .await;

    app.patch(format!("/tasks/{}", task.id))
        .acting_as(&user)
        .form([
            ("title", "Judul Baru"),
            ("description", "Sudah selesai"),
            ("status", "in_progress"),
        ])
        .await
        .assert_redirect_to("/tasks");

    app.assert_database_has(
        "tasks",
        json!({
            "id": task.id,
            "title": "Judul Baru",
            "description": "Sudah selesai",
            "status": "in_progress",
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_own_task(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let task = Task::factory().for_(Task::user, &user).create().await?;

    app.delete(format!("/tasks/{}", task.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/tasks");

    app.assert_model_missing(&task).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_modify_or_delete_another_users_task(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let task = Task::factory().for_(Task::user, &owner).create().await?;

    app.patch(format!("/tasks/{}", task.id))
        .acting_as(&stranger)
        .form([("status", "done")])
        .await
        .assert_forbidden();

    app.delete(format!("/tasks/{}", task.id))
        .acting_as(&stranger)
        .await
        .assert_forbidden();

    app.assert_model_exists(&task).await;

    Ok(())
}
