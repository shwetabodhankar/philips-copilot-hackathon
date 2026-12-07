// Mirror the previous xUnit behaviour: test classes run in parallel, tests in a class run sequentially.
[assembly: Parallelize(Scope = ExecutionScope.ClassLevel)]
