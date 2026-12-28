def predict(scenario) -> list[str]:
    info = scenario.info()
    print("Measured with block size", info["measured"]["r"])
    for point in info["measured"]["curve"]:
        print("  error weight", point["t"], "- failure rate", point["failure_rate"])

    answers = []
    for number, run in enumerate(info["runs"], 1):
        print("run", number, "- block size", run["r"], "- error weight", run["t"])
        # TODO: how many of the 100 decodes of this run will fail?
        # "floor": fewer than 15. "knee": from 15 to 85. "saturation": more than 85.
        # For now this says that nearly every decode works.
        answers.append("floor")

    return answers  # one word for each run, in the same order
