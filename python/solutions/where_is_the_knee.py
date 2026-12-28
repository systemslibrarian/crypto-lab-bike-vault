def predict(scenario) -> list[str]:
    info = scenario.info()
    measured = info["measured"]
    low, high = info["knee"]

    answers = []
    for run in info["runs"]:
        # A check fails when it holds an odd number of errors, and a bigger block spreads the
        # same errors over more checks. So ask: which error weight puts just as many errors into
        # each check at the block size that was measured?
        same = run["t"] / run["r"] * measured["r"]
        # Read the failure rate at the measured point that is closest to this weight.
        point = min(measured["curve"], key=lambda one: abs(one["t"] - same))
        failures = point["failure_rate"] * info["decodes"]
        answers.append("floor" if failures < low else "knee" if failures <= high else "saturation")
    return answers
