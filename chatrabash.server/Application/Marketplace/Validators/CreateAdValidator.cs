using Application.Marketplace.Commands;
using FluentValidation;

namespace Application.Marketplace.Validators;

public class CreateAdValidator : AbstractValidator<CreateAd.Command>
{
    public CreateAdValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Description).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0).WithMessage("Price cannot be negative.");
        RuleFor(x => x.Category).NotEmpty().WithMessage("Category is required.");
        RuleFor(x => x.Condition).IsInEnum().WithMessage("Invalid item condition.");
    }
}
