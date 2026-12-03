use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, workflow};

#[derive(Queueable)]
pub struct DemoWorkflow {
    pub name: String,
}

#[workflow(name = "demo.workflow")]
impl DemoWorkflow {
    async fn handle(self, run: &Run) -> laravel::Result<String> {
        let greeting = run.step("greet", self.greet()).await?;

        run.step("simulate work", self.simulate_work()).await?;
        run.sleep(10.seconds()).await?;
        run.step("finish", self.finish()).await?;

        Ok(greeting)
    }
}

impl DemoWorkflow {
    async fn greet(&self) -> laravel::Result<String> {
        Ok(format!("Hello from {}", self.name))
    }

    async fn simulate_work(&self) -> laravel::Result<()> {
        tokio::time::sleep(std::time::Duration::from_millis(150)).await;

        Ok(())
    }

    async fn finish(&self) -> laravel::Result<()> {
        Ok(())
    }
}
